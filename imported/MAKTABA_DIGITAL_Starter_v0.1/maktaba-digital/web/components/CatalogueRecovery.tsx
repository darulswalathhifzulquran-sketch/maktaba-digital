"use client";
import {useEffect,useState,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {useUI} from './Interface';
export default function CatalogueRecovery(){const router=useRouter(),{t}=useUI(),[attempts,setAttempts]=useState(0),[pending,start]=useTransition();const retry=()=>{setAttempts(n=>n+1);start(()=>router.refresh());};useEffect(()=>{if(pending||attempts>=3)return;const timer=setTimeout(()=>{setAttempts(n=>n+1);start(()=>router.refresh());},[5000,10000,20000][attempts]);return()=>clearTimeout(timer);},[attempts,pending,router]);return <div className="catalogue-recovery" aria-busy={pending}><p role="status">{t(attempts<3?'Opening the catalogue…':'The catalogue is temporarily unavailable. Please try again.')}</p><button type="button" className="btn" disabled={pending} onClick={retry}>{t(pending?'Loading…':'Try again')}</button></div>;}
