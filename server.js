const express=require("express");
const http=require("http");
const {Server}=require("socket.io");
const path=require("path");
const app=express(), server=http.createServer(app), io=new Server(server);
app.use(express.static(path.join(__dirname,"public")));
const rooms=new Map();
io.on("connection",socket=>{
 socket.on("display:join",code=>{
  if(!/^\d{6}$/.test(code))return;
  const old=rooms.get(code);if(old&&old!==socket.id)io.to(old).emit("display:replaced");
  rooms.set(code,socket.id);socket.join("room:"+code);socket.data.role="display";socket.data.code=code;
 });
 socket.on("remote:join",code=>{
  if(rooms.has(code)){socket.join("room:"+code);socket.data.role="remote";socket.data.code=code;socket.emit("remote:joined");}
  else socket.emit("remote:error","ไม่พบรหัสนี้ กรุณาตรวจสอบรหัสบนคอม");
 });
 socket.on("chat:send",data=>{
  if(socket.data.role!=="remote"||!socket.data.code)return;
  const name=String(data?.name||"ผู้ชม").slice(0,24);
  const message=String(data?.message||"").trim().slice(0,120);
  if(message)io.to("room:"+socket.data.code).emit("chat:message",{name,message});
 });
 socket.on("disconnect",()=>{if(socket.data.role==="display"&&rooms.get(socket.data.code)===socket.id)rooms.delete(socket.data.code)});
});
const port=process.env.PORT||3000;server.listen(port,()=>console.log("THREETONE running on "+port));