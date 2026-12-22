import express from "express";
import {AddressInfo} from "net";
import quiz from "../routes/quiz";
import interview from "../routes/interview";
import project from "../routes/project";
import pdf from "../routes/quiz-pdf";
import resume,{normalizePrefillData} from "../routes/resume";
import ai,{classifyGeminiError} from "../routes/aiCredentials";
import {getTopicById,getAllCategories,getTopicsByCategory} from "../lib/topicRegistry";
import {extractRepoContext} from "../lib/repoAnalyzer";
import AdmZip from "adm-zip";

jest.mock("../lib/supabase",()=>({supabaseAdmin:{from:()=>mockDb}}));
jest.mock("../lib/ai/AIProviderRouter",()=>({
  NoApiKeyError:class extends Error {}, InvalidApiKeyError:class extends Error {},
  getProviderForUser:async()=>({provider:{model:"fixture"},isByok:true}),
  callWithUsageTracking:()=>mockReply
}));
let mockReply: unknown;
const mockDb={
  maybeSingle:jest.fn().mockResolvedValue({data:null}), upsert:jest.fn().mockReturnThis(),
  order:jest.fn().mockReturnThis(), update:jest.fn().mockReturnThis(), delete:jest.fn().mockReturnThis(),
  select:jest.fn().mockReturnThis(), eq:jest.fn().mockReturnThis(),
  limit:jest.fn().mockReturnThis(), insert:jest.fn().mockReturnThis(),
  single:jest.fn().mockResolvedValue({data:{id:"saved"}}),
  then:(resolve:Function)=>resolve({data:[]})
};
const app=express();
app.use(express.json(),(req,_res,next)=>{Object.assign(req,{userId:"demo"});next()});
app.use("/project",project);
app.use("/pdf",pdf);
app.use("/resume",resume);
app.use("/ai",ai);
app.use("/quiz",quiz);
app.use("/interview",interview);
const server=app.listen(0,"127.0.0.1");
beforeAll(async()=>{if(!server.listening) await new Promise<void>(resolve=>server.once("listening",resolve))});
afterAll(()=>new Promise<void>(resolve=>server.close(()=>resolve())));
async function post(path:string,body:unknown,status=200){
 const r=await fetch("http://127.0.0.1:"+(server.address() as AddressInfo).port+path,{
   method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)
 });
 expect(r.status).toBe(status);
 return r.json() as Promise<any>;
}
const quizOptions={topic:"SQL",difficulty:"easy",count:1};
test.each([
 ["quiz/generate",{}],["quiz/generate",{...quizOptions,count:0}],
 ["quiz/generate",{...quizOptions,topic:"x".repeat(101)}],
 ["quiz/generate",{topic:"a"}],["quiz/save",{}],["quiz/save",{topic:"a"}],
 ["quiz/save",quizOptions],["quiz/save",{...quizOptions,questions:[null]}],
 ["quiz/save",{...quizOptions,questions:Array(21).fill({})}],
 ["interview/question",{}],["interview/question",{mode:"resume"}],
 ["interview/question",{mode:"technical",history:1}],["interview/question",{mode:"hr",topic:1}],
 ["interview/evaluate",{}],["interview/evaluate",{question:"a"}],
 ["interview/evaluate",{question:"a",userAnswer:"b",mode:"unknown"}],
 ["interview/save",{}],["interview/save",{mode:"hr"}],
 ["interview/save",{mode:"hr",transcript:[]}],["interview/save",{mode:"hr",transcript:Array(51).fill({})}]
] as [string,object][])("%s rejects invalid input %#",async(path,body)=>{
 expect(await post("/"+path,body,400)).toHaveProperty("error");
 expect(mockDb.insert).not.toHaveBeenCalled();
});
test("quiz generation, completion and scoring",async()=>{
 mockReply=[{type:"mcq",question:"Which join keeps every left row?",options:["Inner","Left","Right","Cross"],correct:1,explanation:"Left joins preserve all rows on the left side."}];
 const {questions}=await post("/quiz/generate",quizOptions);
 questions[0].userAnswer={selectedIndex:1};
 expect(await post("/quiz/save",{...quizOptions,questions})).toMatchObject({saved:true,score:1,total:1});
});
test.each([null,[],[{}]])("incomplete quiz %#",async response=>{
 mockReply=response;
 await post("/quiz/generate",quizOptions,502);
});
test("only explicit adaptive mode permits a harder opening question",async()=>{
 mockReply={category:"Java",subtopic:"Classes",questionType:"conceptual",questionText:"What is a class in Java?",expectedConcepts:["type","fields","methods"],rubric:[{weight:100}]};
 await post("/interview/question",{mode:"technical",level:"unknown"},400);
 const result=await post("/interview/question",{mode:"technical",level:"adaptive"});
 expect(result.difficulty).toBe("medium");
});
test("resume question storage failure never returns an unusable id", async()=>{
 const resumeText="Built an inventory service using PostgreSQL and Redis.";
 mockReply={category:"Design",subtopic:"Caching",questionType:"scenario",questionText:"Why did you choose Redis?",
 expectedConcepts:["latency","TTL","invalidation"],rubric:[{weight:100}],sourceEvidence:[{file:"resume",snippet:resumeText}]};
 mockDb.insert.mockResolvedValueOnce({error:{message:"fixture failure"}});
 const response=await post("/interview/question",{mode:"resume",resumeText},502);
 expect(response).not.toHaveProperty("questionId");
 expect(JSON.stringify(response)).not.toContain("fixture failure");
});
test.each(["hr","technical","resume","project"])("%s interview lifecycle",async mode=>{
 const resumeText="Built an inventory service using PostgreSQL and Redis.";
 mockReply={category:"Design",subtopic:"Caching",questionType:"scenario",questionText:"Why did you choose Redis?",
 expectedConcepts:["latency","TTL","invalidation"],rubric:[{weight:100}],sourceEvidence:[{file:"resume",snippet:resumeText}]};
 const {question,difficulty}=await post("/interview/question",{mode,resumeText});
 expect(difficulty).toBe("easy");
 expect(question).toContain("Redis");
 expect(mockDb.insert).toHaveBeenCalledWith(expect.objectContaining({user_id:"demo",question_text:question}));
 mockReply={dimensions:{communication:80,correctness:90},coveredConcepts:["TTL"],misconceptions:[],starStructure:{action:true}};
 const result=await post("/interview/evaluate",{mode,question,userAnswer:"I used a short TTL."});
 expect(result.overallScore).toEqual(expect.any(Number));
 expect(await post("/interview/save",{mode,transcript:[{question,...result}]})).toMatchObject({saved:true});
});
test.each([["invalid api key","INVALID"],["429","QUOTA_EXCEEDED"],["billing","BILLING_REQUIRED"],["403","BLOCKED"],["timeout","NETWORK_ERROR"],["other","INVALID"]])("provider feedback for %s",(msg,status)=>{
 expect(classifyGeminiError(new Error(msg)).status).toBe(status);
});
test("topic categories round trip",()=>{
 const topics=getAllCategories().flatMap(getTopicsByCategory);
 expect(topics.length).toBeGreaterThan(0);
 for(const topic of topics)expect(getTopicById(topic.id)).toEqual(topic);
});
test("extract a real ZIP with source files",async()=>{
 const zip=new AdmZip();
 zip.addFile("demo/src/main.ts",Buffer.from("export function calculateTotal(amount:number){return amount*2}"));
 zip.addFile("demo/README.md",Buffer.from("Example application"));
 const buffer=zip.toBuffer();
 const result=await extractRepoContext({file:{buffer,size:buffer.length,originalname:"demo.zip"} as Express.Multer.File});
 expect(JSON.stringify(result)).toContain("calculateTotal");
});
const url=(path:string)=>"http://127.0.0.1:"+(server.address() as AddressInfo).port+path;
test.each(["/ai/credentials","/ai/credentials/validate"])("check required provider fields at %s",async path=>{
 for(const input of [{provider:"none"},{provider:"gemini"},{provider:"gemini",apiKey:"x".repeat(5000)}])
   expect(await post(path,input,400)).toHaveProperty("error");
});
test("provider and resume lists support a new account",async()=>{
 for(const [path,key] of [["/ai/providers","providers"],["/resume/list","resumes"]]){
   expect(await (await fetch(url(path))).json()).toEqual({[key]:[]});
 }
});
test("resume draft create, update, remove",async()=>{
 const draft={templateId:"classic",formData:{summary:"example"},generatedContent:{}};
 for(const input of [{},{templateId:"classic"},{...draft,generatedContent:null},{...draft,templateId:"other"}])
  await post("/resume/save",input,400);
 expect(await post("/resume/save",draft)).toEqual({resume:{id:"saved"}});
 await post("/resume/save",{...draft,id:"saved"});
 expect(mockDb.update).toHaveBeenCalled();
 expect(await (await fetch(url("/resume/saved"),{method:"DELETE"})).json()).toEqual({success:true});
});
test("missing upload or evaluation fields explain the error",async()=>{
 for(const path of ["/pdf","/project/evaluate-question","/project/evaluate-pitch","/interview/misconception/bad/resolve","/resume/extract-reference"])
  expect(await post(path,{},400)).toHaveProperty("error");
});
test("project feedback and pitch evaluation",async()=>{
 for(const path of ["/project/evaluate-question","/project/evaluate-pitch"]){
   mockReply={overallScore:85,feedback:["Good"],coveredPoints:["index"],dimensions:{clarity:80,structure:90,simplicity:75,technicalCorrectness:80,ownership:90,correctness:81,completeness:85,depth:75},improvedAnswer:"Measure",dynamicFollowUps:["Why?"]};
   expect((await post(path,{question:"Why?",userAnswer:"latency",candidateAnswer:"latency",sourceEvidence:[{file:"demo.ts",snippet:"index"}]})).overallScore).toBe(85);
 }
});
test("project ZIP analysis keeps only evidence from actual files",async()=>{
 const zip=new AdmZip();
 const snippet="export function calculateTotal(amount:number){return amount*2}";
 zip.addFile("demo/src/main.ts",Buffer.from(snippet));
 const form=new FormData();
 form.append("zip",new Blob([new Uint8Array(zip.toBuffer())],{type:"application/zip"}),"demo.zip");
 mockReply={summary:"Example",stack:["TS"],pitch:"Pricing",interviewQuestions:["Why?"],importantFiles:[{file:"demo/src/main.ts",role:"entry"}],
 questionsWithEvidence:[snippet,"not present in this project"].map(text=>({question:"Why?",expectedAnswer:["cost"],sourceEvidence:[{file:"main.ts",snippet:text}]}))};
 const response=await fetch(url("/project/analyze"),{method:"POST",body:form});
 expect(await response.json()).toMatchObject({_meta:{verifiedQuestions:1,droppedQuestions:1}});
});
test.each(["technical","hr"])("evaluate %s with a saved rubric",async mode=>{
 mockDb.maybeSingle.mockResolvedValueOnce({data:{id:"example",domain:mode,category:"Development",subtopic:"Delivery",difficulty:"medium",question_type:"scenario",expected_concepts:["latency"],rubric:[{weight:100,criterion:"cost"}]}});
 mockReply={dimensions:{communication:88},misconceptions:[{belief:"all fast",correction:"measure latency"}],missingConcepts:["metrics"],incorrectConcepts:[],vagueClaimsDetected:["fast"],betterAnswerOutline:"Explain",strongInterviewAnswer:"Measured",improvedAnswerOutline:"Outline",followUpQuestion:"Why?",suggestedFollowUp:"How?",competencyScores:{ownership:90},feedback:mode==="hr"?["Clear"]:{strengths:["Good"]}};
 const result=await post("/interview/evaluate",{mode,question:"What was the impact?",questionId:"example",userAnswer:"It was fast."});
 expect(result.overallScore).toEqual(expect.any(Number));
 expect(mockDb.eq.mock.calls.slice(0,2)).toEqual([["user_id","demo"],["id","example"]]);
 expect(mockDb.upsert).toHaveBeenCalledWith(expect.objectContaining({attempts:1}),expect.anything());
});
test("adaptive history with a mix of legacy and new scores",async()=>{
 await post("/interview/question",{mode:"technical",history:[null]},400);
 mockReply={category:"Python",subtopic:"Lists",questionType:"scenario",questionText:"How do you create a list?",expectedConcepts:["allocation","order","index"],commonMistakes:["typo"],rubric:[{weight:100}]};
 const result=await post("/interview/question",{mode:"technical",topic:"Python",history:[{question:"First?",overallScore:95,difficulty:"easy",competency:"Lists"},{technicalScore:80},{}]});
 expect(result.question).toContain("list");
});
test("resume normalization, PDF export and notes quiz round trip",async()=>{
 const entry={id:"one",title:"Engineer",name:"App",degree:"CS",institution:"Example",source:"repo",bullets:["Reduced search latency by 20 percent using a PostgreSQL index and measured query plans on representative data."]};
 const content=normalizePrefillData({contactInfo:{fullName:"Example Candidate",email:"candidate@example.invalid"},summary:"Designed distributed systems with PostgreSQL and Redis for financial services.",skills:{database:["SQL"]},experience:[entry,null],education:[entry,null],projects:[entry,null],certifications:[entry,null]});
 expect(content.projects[0].source).toBe("repo");
 const file=await fetch(url("/resume/export-pdf"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({generatedContent:content})});
 expect(file.headers.get("content-type")).toContain("application/pdf");
 const form=new FormData();
 form.append("pdf",await file.blob(),"notes.pdf");
 form.append("count","1");
 mockReply=[{type:"mcq",question:"What was the impact on latency?",options:["10%","20%","30%","40%"],correct:1,explanation:"The document describes a 20 percent improvement."}];
 const send=()=>fetch(url("/pdf"),{method:"POST",body:form});
 expect((await send()).status).toBe(200);
 mockReply=[];
 expect((await send()).status).toBe(502);
 form.set("count","30");
 expect((await send()).status).toBe(400);
 form.set("difficulty","other");
 expect((await send()).status).toBe(400);
});
test.each(["/resume/generate","/resume/export-pdf","/resume/validate-ats","/resume/validate-claims","/resume/project-from-repo"])("invalid resume input at %s",async path=>{
 await post(path,{},400);
});
test.each(["/project/evaluate-question","/project/evaluate-pitch"])("%s never invents a default grade",async path=>{
 mockReply={};
 const response=await post(path,{question:"How?",userAnswer:"Use indexes",candidateAnswer:"Use indexes"},502);
 expect(response.error).toContain("incomplete");
 expect(response.overallScore).toBeUndefined();
});
