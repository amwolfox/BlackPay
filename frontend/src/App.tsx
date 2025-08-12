import React, { useState } from 'react';
import axios from 'axios';
export default function App(){
  const [from,setFrom]=useState('service-a'); const [to,setTo]=useState('service-b'); const [amount,setAmount]=useState(10);
  const [logs,setLogs]=useState<any[]>([]);
  const send=async()=>{ try{ const {data}=await axios.post('http://localhost:5001/transactions',{fromService:from,toService:to,amount}); setLogs(prev=>[{txId:data.txId,status:data.status,time:new Date().toISOString()},...prev]); }catch(e){ alert('send failed') } };
  return (<div style={{padding:20,fontFamily:'Arial'}}><h2>BlackPay</h2><div><label>From: <select value={from} onChange={e=>setFrom(e.target.value)}><option>service-a</option><option>service-b</option></select></label><label style={{marginLeft:10}}>To: <select value={to} onChange={e=>setTo(e.target.value)}><option>service-a</option><option>service-b</option></select></label><label style={{marginLeft:10}}>Amount: <input type='number' value={amount} onChange={e=>setAmount(Number(e.target.value))} /></label><button style={{marginLeft:10}} onClick={send}>Send</button></div><h3>Transactions</h3><ul>{logs.map(l=><li key={l.txId}>{l.txId} — {l.status} — {l.time}</li>)}</ul></div>); }
