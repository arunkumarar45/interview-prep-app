import express from "express";
import {AddressInfo} from "node:net";
import {Server} from "node:http";

const mockDelete=jest.fn();
const mockFrom=jest.fn();
jest.mock("../lib/supabase",()=>({
  supabaseAdmin:{auth:{admin:{deleteUser:mockDelete}},from:mockFrom}
}));
jest.mock("../middleware/auth",()=>({
  requireAuth:(req:express.Request,_res:express.Response,next:express.NextFunction)=>{
    Object.assign(req,{userId:"fixture-account"});
    next();
  }
}));
let server:Server;
beforeAll(async()=>{
  Object.assign(process.env,{PORT:"0",SUPABASE_URL:"https://example.invalid",
    SUPABASE_SERVICE_ROLE_KEY:"fixture",CREDENTIAL_ENCRYPTION_KEY:"fixture"});
  jest.spyOn(console,"log").mockImplementation(()=>{});
  jest.spyOn(console,"error").mockImplementation(()=>{});
  const listen=jest.spyOn(express.application,"listen");
  require("../index");
  server=listen.mock.results[0].value;
  if(!server.listening) await new Promise<void>(resolve=>server.once("listening",resolve));
});
afterAll(async()=>{
  jest.restoreAllMocks();
  if(server) await new Promise<void>(resolve=>server.close(()=>resolve()));
});
test.each([204,500])("one deletion operation for status %i",async status=>{
 mockDelete.mockResolvedValueOnce({error:status===500?new Error("blocked"):null});
 const response=await fetch("http://127.0.0.1:"+(server.address() as AddressInfo).port+"/api/account",{method:"DELETE"});
 expect(response.status).toBe(status);
 expect(mockDelete).toHaveBeenCalledTimes(1);
 expect(mockDelete).toHaveBeenCalledWith("fixture-account");
 expect(mockFrom).not.toHaveBeenCalled();
});
