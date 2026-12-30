"use client";
import {useEffect,useState} from 'react';
import {T} from './Interface';
export default function Connectivity(){
 const [offline,setOffline]=useState(false);
 useEffect(()=>{
  const update=()=>setOffline(!navigator.onLine);update();
  window.addEventListener('online',update);window.addEventListener('offline',update);
  if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});
  return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);};
 },[]);
 return offline?<p className="connectivity-notice" role="status"><T text="You are offline. Reconnect to load books and PDFs. Your saved notes remain on this device."/></p>:null;
}
