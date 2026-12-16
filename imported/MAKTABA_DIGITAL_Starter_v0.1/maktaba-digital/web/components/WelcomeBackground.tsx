"use client";
import {useEffect,useRef,useState} from 'react';
export default function WelcomeBackground(){
 const video=useRef<HTMLVideoElement>(null);const [enabled,setEnabled]=useState(false),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 useEffect(()=>{const motion=window.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setEnabled(!motion.matches);update();motion.addEventListener('change',update);return()=>motion.removeEventListener('change',update);},[]);
 useEffect(()=>{const el=video.current;if(!el||!enabled||failed)return;const update=()=>{if(document.hidden)el.pause();else void el.play().catch(()=>{});};update();document.addEventListener('visibilitychange',update);return()=>{document.removeEventListener('visibilitychange',update);el.pause();};},[enabled,failed]);
 return <div className="welcome-scene welcome-video-scene" aria-hidden="true">{enabled&&!failed&&<video ref={video} className={ready?'is-playing':''} autoPlay muted loop playsInline preload="metadata" poster="/branding/jamia-welcome.jpg" tabIndex={-1} disablePictureInPicture onPlaying={()=>setReady(true)} onError={()=>setFailed(true)}><source src="/branding/jamia-welcome.mp4" type="video/mp4"/></video>}</div>;
}
