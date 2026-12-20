import {GeminiProvider} from "../lib/ai/GeminiProvider";
const mockGenerate=jest.fn();
jest.mock("@google/genai",()=>({GoogleGenAI:jest.fn(()=>({models:{generateContent:mockGenerate}}))}));
beforeEach(()=>{mockGenerate.mockReset();jest.spyOn(console,"warn").mockImplementation(()=>{});});
afterEach(()=>{jest.useRealTimers();jest.restoreAllMocks()});
test("JSON retry recovers once and strips code fences",async()=>{
 mockGenerate.mockResolvedValueOnce({text:"?"}).mockResolvedValueOnce({text:"```json\n[1]\n```"});
 expect(await new GeminiProvider("fixture").generateJSON("test")).toEqual([1]);
 expect(mockGenerate).toHaveBeenCalledTimes(2);
});
test("malformed output stays out of errors",async()=>{
 mockGenerate.mockResolvedValue({text:"private example"});
 await expect(new GeminiProvider("fixture").generateJSON("test")).rejects.toThrow(/^GeminiProvider: malformed JSON after retry$/);
});
test("timeout reaches the SDK request",async()=>{
 mockGenerate.mockImplementation(({config})=>new Promise((_,reject)=>config.abortSignal.addEventListener("abort",()=>reject(new Error("cancelled")))));
 await expect(new GeminiProvider("fixture",25).generateJSON("test")).rejects.toThrow(/timed out/);
});
test("bounded retry on transient outage",async()=>{
 jest.useFakeTimers();
 mockGenerate.mockRejectedValue(new Error("503"));
 const check=expect(new GeminiProvider("fixture").generateJSON("test")).rejects.toThrow("503");
 await jest.runAllTimersAsync();
 await check;
 expect(mockGenerate).toHaveBeenCalledTimes(3);
});
