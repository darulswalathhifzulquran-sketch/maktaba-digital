"use client";
import {useCallback,useEffect,useRef,useState} from 'react';
import type {Book} from '@/lib/api';
import {T} from './Interface';
import WelcomeShelf from './WelcomeShelf';

export default function WelcomeCatalogue({initialBooks,unavailable}:{initialBooks:Book[];unavailable:boolean}){
 const [books,setBooks]=useState(initialBooks),[failed,setFailed]=useState(unavailable),[busy,setBusy]=useState(false);
 const pending=useRef<AbortController|null>(null),alive=useRef(true),recovered=useRef(!unavailable);
 const retry=useCallback(async(signal?:AbortSignal)=>{
  if(pending.current||signal?.aborted)return false;
  const request=new AbortController();pending.current=request;
  const abort=()=>request.abort();signal?.addEventListener('abort',abort,{once:true});
  const timeout=window.setTimeout(abort,45000);setBusy(true);
  try{
   const response=await fetch('/api/welcome-catalogue',{cache:'no-store',signal:request.signal});
   if(!response.ok)throw new Error('Catalogue unavailable');
   const result=await response.json() as {books:Book[]};
   if(!Array.isArray(result.books))throw new Error('Invalid catalogue');
   if(request.signal.aborted)return false;
   recovered.current=true;setBooks(result.books);setFailed(false);return true;
  }catch{if(alive.current&&!signal?.aborted)setFailed(true);return false;}
  finally{window.clearTimeout(timeout);signal?.removeEventListener('abort',abort);if(pending.current===request)pending.current=null;if(alive.current&&!signal?.aborted)setBusy(false);}
 },[]);
 useEffect(()=>{
  if(!unavailable)return;
  const lifetime=new AbortController();let timer:number|undefined;
  const run=async(attempt:number)=>{
   if(recovered.current||lifetime.signal.aborted)return;
   const success=await retry(lifetime.signal);
   if(!success&&!lifetime.signal.aborted&&attempt<2)timer=window.setTimeout(()=>void run(attempt+1),attempt===0?5000:15000);
  };
  void run(0);
  return()=>{lifetime.abort();window.clearTimeout(timer);pending.current?.abort();};
 },[unavailable,retry]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;pending.current?.abort();};},[]);
 return <>
  <WelcomeShelf books={books}/>
  {failed&&<div className="welcome-fallback" aria-live="polite" aria-busy={busy}>
   <p><T text={busy?'Loading…':'The catalogue is temporarily unavailable. Please try again.'}/></p>
   <button type="button" className="welcome-catalogue-retry" disabled={busy} onClick={()=>void retry()}><T text={busy?'Loading…':'Try again'}/></button>
  </div>}
 </>;
}
