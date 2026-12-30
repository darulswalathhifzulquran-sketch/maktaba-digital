"use client";
import {T,useUI} from "@/components/Interface";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFDocumentLoadingTask, RenderTask } from "pdfjs-dist";
import { readingEntries, saveReading } from "@/lib/reading";
import Link from "next/link";
import {ArrowLeft,ArrowRight,Bookmark,BookOpen,FileText,Maximize,Minus,Plus,NotebookPen,Sun,Moon,X} from "lucide-react";
import ReaderTools,{CopyReference} from "./ReaderTools";

type Props={url:string;volume?:string;title?:string;initialPage?:number;backHref?:string};
export default function PDFViewer({url,volume="preview",title="PDF Reader",initialPage,backHref="/reading-rooms"}:Props){
 const {t,dark,setDark}=useUI();
 const host=useRef<HTMLDivElement>(null), frame=useRef<HTMLElement>(null), doc=useRef<PDFDocumentProxy|null>(null),loadedDocument=useRef("");
 const [page,setPage]=useState(1),[total,setTotal]=useState(0),[zoom,setZoom]=useState(1),[width,setWidth]=useState(700),[height,setHeight]=useState(800),[fit,setFit]=useState("width"),[ready,setReady]=useState(false),[error,setError]=useState(""),[busy,setBusy]=useState(true),[marks,setMarks]=useState<number[]>([]),[notes,setNotes]=useState<Record<string,string>>({}),[panel,setPanel]=useState(false),[theme,setTheme]=useState("paper"),[jump,setJump]=useState("1"),[aspect,setAspect]=useState(0.707);
 const [fullscreen,setFullscreen]=useState(false),[notice,setNotice]=useState("");
 useEffect(()=>{const update=()=>setFullscreen(!!document.fullscreenElement);document.addEventListener("fullscreenchange",update);return()=>document.removeEventListener("fullscreenchange",update);},[]);
 async function toggleFullscreen(){setNotice("");try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.fullscreenEnabled&&frame.current?.requestFullscreen)await frame.current.requestFullscreen();else setNotice(t("Fullscreen is unavailable in this browser."));}catch{setNotice(t("Fullscreen is unavailable in this browser."));}}
 const notesButton=useRef<HTMLButtonElement>(null),notesPanel=useRef<HTMLElement>(null);
 const currentPage=useRef(page);currentPage.current=page;
 useEffect(()=>{let dead=false; let task:PDFDocumentLoadingTask|undefined; loadedDocument.current="";setReady(false);setBusy(true);setError("");setTotal(0);
 const saved=readingEntries()[volume];setPage(initialPage||saved?.page||1);setMarks(saved?.bookmarks||[]);setNotes(saved?.notes||{});
 (async()=>{try{const pdfjs=await import("pdfjs-dist");pdfjs.GlobalWorkerOptions.workerSrc="/pdfjs/pdf.worker.min.mjs"; task=pdfjs.getDocument({url,rangeChunkSize:262144,disableAutoFetch:true,disableStream:true,wasmUrl:"/pdfjs/wasm/",standardFontDataUrl:"/pdfjs/standard_fonts/",cMapUrl:"/pdfjs/cmaps/",cMapPacked:true}); const pdf=await task.promise;if(dead)return; const first=await pdf.getPage(1);if(dead)return;const initial=first.getViewport({scale:1});setAspect(initial.width/initial.height);doc.current=pdf;loadedDocument.current=`${volume}:${url}`;setTotal(pdf.numPages);setPage(p=>Math.max(1,Math.min(pdf.numPages,p)));setReady(true);}catch{if(!dead){setError("The PDF could not be opened. Please try again.");setBusy(false);}}})();
 return()=>{dead=true;doc.current=null;void task?.destroy();};},[url,volume,initialPage]);
 useEffect(()=>{if(!host.current)return;const element=host.current;const observer=new ResizeObserver(()=>{const style=getComputedStyle(element);setWidth(Math.max(1,element.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)));setHeight(Math.max(1,element.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)));});observer.observe(element);return()=>observer.disconnect();},[]);
 const fittedWidth=fit==="page"?Math.min(width,height*aspect):width;
 useEffect(()=>{if(!panel)return;const previous=document.activeElement as HTMLElement|null;notesPanel.current?.querySelector<HTMLButtonElement>("button")?.focus();const key=(event:KeyboardEvent)=>{if(event.key==="Escape"){setPanel(false);notesButton.current?.focus();}};document.addEventListener("keydown",key);return()=>{document.removeEventListener("keydown",key);if(previous?.isConnected&&notesPanel.current?.contains(document.activeElement))previous.focus();};},[panel]);
 // One-finger native scrolling remains intact; two fingers resize the PDF only.
 useEffect(()=>{const element=host.current;if(!element)return;let startDistance=0,startZoom=1,nextZoom=zoom;const distance=(e:TouchEvent)=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 const start=(e:TouchEvent)=>{if(e.touches.length===2){startDistance=distance(e);startZoom=zoom;nextZoom=zoom;}};
 const move=(e:TouchEvent)=>{if(e.touches.length!==2||!startDistance)return;e.preventDefault();nextZoom=Math.max(.5,Math.min(3,startZoom*distance(e)/startDistance));element.querySelectorAll<HTMLElement>(".vertical-page").forEach(page=>{page.style.transform=`scale(${nextZoom/startZoom})`;page.style.transformOrigin="top center";});};
 const end=()=>{if(!startDistance)return;startDistance=0;element.querySelectorAll<HTMLElement>(".vertical-page").forEach(page=>{page.style.transform="";page.style.transformOrigin="";});setZoom(nextZoom);};
 element.addEventListener("touchstart",start,{passive:true});element.addEventListener("touchmove",move,{passive:false});element.addEventListener("touchend",end);element.addEventListener("touchcancel",end);return()=>{element.removeEventListener("touchstart",start);element.removeEventListener("touchmove",move);element.removeEventListener("touchend",end);element.removeEventListener("touchcancel",end);};},[zoom]);
 const visible=useCallback((n:number)=>{const element=host.current?.querySelector<HTMLElement>(`[data-page="${n}"]`);if(!host.current||!element)return;const viewport=host.current.getBoundingClientRect(),bounds=element.getBoundingClientRect(),center=(viewport.top+viewport.bottom)/2;if(bounds.top<=center&&bounds.bottom>=center)setPage(n);},[]);
 const navigate=useCallback((n:number)=>{const target=Math.max(1,Math.min(total,Number.isFinite(n)?Math.trunc(n):1));const element=host.current?.querySelector<HTMLElement>(`[data-page="${target}"]`);if(element&&host.current)host.current.scrollTo({top:element.offsetTop-12,behavior:"instant"});setPage(target);},[total]);
 useLayoutEffect(()=>{if(ready)navigate(currentPage.current);},[fittedWidth,zoom,panel,ready,navigate]);
 useEffect(()=>{if(!ready)return;setBusy(false);const saved=initialPage||readingEntries()[volume]?.page||1;const id=requestAnimationFrame(()=>navigate(saved));return()=>cancelAnimationFrame(id);},[ready,volume,navigate,initialPage]);
 useEffect(()=>{setJump(String(page));if(ready&&loadedDocument.current===`${volume}:${url}`)saveReading({volume,title,page,total,updated:Date.now(),bookmarks:marks,notes});},[page,total,ready,volume,url,title,marks,notes]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.ctrlKey||e.altKey||e.metaKey||(e.target as HTMLElement).closest("input,textarea,select,button,a,[contenteditable=true]"))return;if(e.key==="ArrowRight"){e.preventDefault();navigate(page+1);}if(e.key==="ArrowLeft"){e.preventDefault();navigate(page-1);}};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);},[total,page,navigate]);
 const go=()=>navigate(Number(jump)||1);
 const bookmark=()=>setMarks(m=>m.includes(page)?m.filter(n=>n!==page):[...m,page].sort((a,b)=>a-b));
 const percent=total?Math.round(page/total*100):0;
 return <section ref={frame} className={`pdf-room immersive-reader theme-${theme}`} aria-label={t("PDF reading room")}>
  <header className="immersive-topbar">
   <Link href={backHref} className="reader-exit"><ArrowLeft size={16}/><T text="Exit"/></Link>
   <div className="immersive-title"><strong lang="ar" dir="auto">{title}</strong><span><T text="PDF reading room"/> · {percent}% <T text="complete"/></span></div>
   <div className="immersive-tools">
    <button ref={notesButton} className="notes-toggle" onClick={()=>setPanel(p=>!p)} aria-expanded={panel} aria-controls="reader-desk" title={t("My notes & bookmarks")}><NotebookPen size={17}/><span><T text="Notes"/></span></button>
    <button disabled={!ready} aria-label={t(marks.includes(page)?"Remove bookmark":"Bookmark this page")} aria-pressed={marks.includes(page)} onClick={bookmark} title={t(marks.includes(page)?"★ Saved":"☆ Bookmark")}><Bookmark size={17} fill={marks.includes(page)?"currentColor":"none"}/></button>
    <button aria-label={t(dark?"Light mode":"Dark mode")} aria-pressed={dark} onClick={()=>setDark(!dark)} title={t(dark?"Light mode":"Dark mode")}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button>
    <button className="fullscreen-toggle" aria-label={t(fullscreen?"Exit fullscreen":"Fullscreen")} aria-pressed={fullscreen} title={t(fullscreen?"Exit fullscreen":"Fullscreen")} onClick={()=>void toggleFullscreen()}><Maximize size={17}/></button>
   </div>
  </header>
  <div className="reader-progress" role="progressbar" aria-label={t("Reading progress")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{width:`${total?page/total*100:0}%`}}/></div>
  {notice&&<div className="reader-notice" role="status">{notice}<button aria-label={t("Dismiss")} onClick={()=>setNotice("")}><X size={14}/></button></div>}
  <div className={`reader-workspace ${panel?"has-panel":""}`}>
   <div className="pdf-canvas-wrap vertical-pages" ref={host} aria-busy={busy} aria-label={t("PDF pages")} tabIndex={0}>
    {busy&&<div className="pdf-status" role="status"><BookOpen size={19}/><T text="Opening page…"/></div>}
    {error&&<div className="reader-load-error"><p className="pdf-error" role="alert">{t(error)}</p><button onClick={()=>window.location.reload()}><T text="Try again"/></button><a href={url} target="_blank" rel="noreferrer"><T text="Open original PDF ↗"/></a></div>}
    {ready&&doc.current&&Array.from({length:total},(_,i)=><VerticalPage key={`${url}-${i}`} pdf={doc.current!} number={i+1} width={fittedWidth} zoom={zoom} root={host} onVisible={visible} initialAspect={aspect}/>)}
   </div>
   {panel&&<aside ref={notesPanel} className="reader-sidebar" id="reader-desk" aria-label={t("My notes & bookmarks")}>
    <div className="desk-heading"><h2><T text="Your reading desk"/></h2><button onClick={()=>{setPanel(false);notesButton.current?.focus();}} aria-label={t("Close notes")}><X size={18}/></button></div>
    <p className="muted"><T text="Saved on this browser/device."/></p>
    <label className="page-note-label" htmlFor="page-note"><NotebookPen size={16}/><T text="Note for page"/> {page}</label>
    <textarea id="page-note" dir="auto" aria-label={`${t("Note for page")} ${page}`} value={notes[String(page)]||""} onChange={e=>setNotes(n=>({...n,[page]:e.target.value}))} placeholder={t("Write a reference, question or reflection…")} maxLength={5000}/>
    <small><T text="Saved automatically · Arrow keys turn pages."/></small>
    <CopyReference title={title} page={page} volume={volume}/>
    <h3><T text="Bookmarks"/></h3><div className="bookmark-list">{marks.map(n=><button key={n} onClick={()=>navigate(n)}><T text="Page"/> {n}</button>)}{!marks.length&&<p><T text="No bookmarks yet."/></p>}</div>
    <details className="reader-extra-tools"><summary><T text="Contents & text search"/></summary>{ready&&doc.current&&<ReaderTools pdf={doc.current} page={page} navigate={navigate}/>}</details>
    <a href={url} target="_blank" rel="noreferrer" className="reader-original"><FileText size={14}/><T text="Open original PDF ↗"/></a>
   </aside>}
  </div>
  <div role="toolbar" className="immersive-bottom reader-controls" aria-label={t("PDF controls")}>
   <div className="reader-pagination"><button disabled={page<=1||!ready} aria-label={t("Previous page")} onClick={()=>navigate(page-1)}><ArrowLeft size={17}/></button><form onSubmit={e=>{e.preventDefault();go();}}><label className="reader-sr-only" htmlFor="pdf-page"><T text="Page"/></label><input id="pdf-page" type="number" min={1} max={total||1} value={jump} disabled={!ready} onChange={e=>setJump(e.target.value)} onBlur={go}/><span>/ {total||"—"}</span></form><button disabled={page>=total||!ready} aria-label={t("Next page")} onClick={()=>navigate(page+1)}><ArrowRight size={17}/></button></div>
   <span className="reader-scroll-hint"><T text="Scroll to read"/></span>
   <div className="reader-view-controls"><select aria-label={t("Reading theme")} value={theme} onChange={e=>setTheme(e.target.value)}><option value="paper">{t("Paper")}</option><option value="sepia">{t("Sepia")}</option><option value="night">{t("Night")}</option></select><button aria-label={t("Zoom out")} disabled={zoom<=.5} onClick={()=>setZoom(z=>Math.max(.5,z-.25))}><Minus size={16}/></button><select className="reader-fit-mode" aria-label={t("Page fit")} value={fit} onChange={e=>{setFit(e.target.value);setZoom(1);}}><option value="width">{t("Fit width")}</option><option value="page">{t("Fit page")}</option></select><button className="reader-fit" onClick={()=>setZoom(1)} aria-label={`${t("Reset zoom")} · ${Math.round(zoom*100)}%`}>{Math.round(zoom*100)}%</button><button aria-label={t("Zoom in")} disabled={zoom>=3} onClick={()=>setZoom(z=>Math.min(3,z+.25))}><Plus size={16}/></button></div>
  </div>
 </section>;
}

const VerticalPage=memo(function VerticalPage({pdf,number,width,zoom,root,onVisible,initialAspect}:{pdf:PDFDocumentProxy;number:number;width:number;zoom:number;root:React.RefObject<HTMLDivElement|null>;onVisible:(n:number)=>void;initialAspect:number}){
 const box=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null);const [near,setNear]=useState(false),[aspect,setAspect]=useState(initialAspect),[error,setError]=useState(false),[rendered,setRendered]=useState(false);
 useEffect(()=>{const el=box.current;if(!el)return;const observer=new IntersectionObserver(entries=>setNear(entries[0].isIntersecting),{root:root.current,rootMargin:"100% 0px"});observer.observe(el);const center=new IntersectionObserver(entries=>{if(entries[0].isIntersecting)onVisible(number);},{root:root.current,rootMargin:"-45% 0px -45% 0px"});center.observe(el);return()=>{observer.disconnect();center.disconnect();};},[root,number,onVisible]);
 useEffect(()=>{if(!near)return;let dead=false,task:RenderTask|undefined;setError(false);setRendered(false);(async()=>{try{const page=await pdf.getPage(number);if(dead||!canvas.current)return;const natural=page.getViewport({scale:1});setAspect(natural.width/natural.height);const viewport=page.getViewport({scale:Math.min(width,1100)*zoom/natural.width});const c=canvas.current,ctx=c.getContext("2d");if(!ctx)return;const ratio=Math.min(window.devicePixelRatio||1,2);c.width=Math.floor(viewport.width*ratio);c.height=Math.floor(viewport.height*ratio);task=page.render({canvas:c,canvasContext:ctx,viewport,transform:ratio===1?undefined:[ratio,0,0,ratio,0,0]});await task.promise;if(!dead)setRendered(true);}catch(e){if(!dead&&!(e instanceof Error&&e.name==="RenderingCancelledException"))setError(true);}})();return()=>{dead=true;task?.cancel();if(canvas.current){canvas.current.width=0;canvas.current.height=0;}};},[near,pdf,number,width,zoom]);
 return <div ref={box} data-page={number} className="vertical-page" style={{width:Math.min(width,1100)*zoom,aspectRatio:aspect}}><span className="page-number">{number}</span>{!rendered&&!error&&<span className="page-loading"><T text="Opening page…"/></span>}{error&&<p role="alert"><T text="Unable to render this page."/></p>}<canvas ref={canvas} width={0} height={0} style={{visibility:rendered?"visible":"hidden"}} aria-label={`Original PDF, page ${number}`} /></div>;
});

