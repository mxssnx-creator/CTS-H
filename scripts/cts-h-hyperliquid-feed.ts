import { createWriteStream } from "node:fs";
import { once } from "node:events";
import { parseArgs } from "node:util";
import { createHyperliquidCapture } from "../src/lib/desk/hyperliquid-market-data.ts";

const { values } = parseArgs({options:{
  symbols:{type:"string",default:"BTC,ETH,SOL"},leaders:{type:"string"},out:{type:"string"},
  seconds:{type:"string",default:"60"},
}});
const symbols=[...new Set(values.symbols!.split(","))];
const leaders=values.leaders?[...new Set(values.leaders.toLowerCase().split(","))]:[];
const seconds=Number(values.seconds);
if(!values.out||!Number.isInteger(seconds)||seconds<5||seconds>3600||symbols.length>25||
  symbols.some(x=>!/^[A-Z0-9]{1,16}$/.test(x))||leaders.length>5||
  leaders.some(x=>!/^0x[0-9a-f]{40}$/.test(x)))
  throw new Error("Usage: --out PATH [--symbols BTC,ETH,SOL] [--seconds 5..3600] [--leaders 0x...]");
const tape=createHyperliquidCapture(symbols,leaders);
const output=createWriteStream(values.out,{flags:"wx"});
await once(output,"open");
let wrote=0,quoteCount=0,signalCount=0,queueFull=false,connected=false;
const seen=new Set<string>();
const start=Date.now();
let lastPing=start;
const socket=new WebSocket("wss://api.hyperliquid.xyz/ws");
await new Promise<void>((resolve)=>{
  const finish=()=>{clearTimeout(timer);clearInterval(ping);socket.close();resolve();};
  const timer=setTimeout(finish,seconds*1000);
  const ping=setInterval(()=>{
    if(socket.readyState===WebSocket.OPEN && Date.now()-lastPing>=25000) {
      socket.send(JSON.stringify({method:"ping"}));lastPing=Date.now();
    }
  },1000);
  socket.addEventListener("open",()=>{
    connected=true;
    for(const subscription of tape.subscriptions)
      socket.send(JSON.stringify({method:"subscribe",subscription}));
  });
  socket.addEventListener("message",event=>{
    if(typeof event.data!=="string") return;
    let message:unknown;
    try{message=JSON.parse(event.data);}catch{return;}
    for(const row of tape.observe(message,Date.now())){
      if(queueFull)return;
      if(row.kind==="quote"){quoteCount++;seen.add(row.symbol);}else signalCount++;
      wrote++;
      if(!output.write(JSON.stringify(row)+"\n")) {
        queueFull=true;finish();
      }
    }
  });
  socket.addEventListener("error",finish,{once:true});
  socket.addEventListener("close",()=>{clearInterval(ping);clearTimeout(timer);resolve();},{once:true});
});
await new Promise<void>((resolve,reject)=>{output.once("error",reject);output.end(resolve);});
console.log(JSON.stringify({connected,elapsedMs:Date.now()-start,quotes:quoteCount,signals:signalCount,
  symbols:[...seen].sort(),records:wrote,backpressureStopped:queueFull}));
if(!quoteCount || queueFull)process.exitCode=2;
