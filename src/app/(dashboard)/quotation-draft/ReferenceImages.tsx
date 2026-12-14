"use client";
import {useEffect,useRef,useState,type DragEvent} from "react";
import {ImagePlus,ArrowUp,ArrowDown,Trash2} from "lucide-react";
import {MAX_IMAGES,imageRows,moveImage,printableImages,readImage,imageDataUrl,type ReferenceGallery,type ReferenceImage} from "@/lib/quotation-images";
import styles from "./page.module.css";

type Sources={key:string;urls:Record<string,string>;missing:string[]};
const initialSources:Sources={key:"",urls:{},missing:[]};
export function useReferenceSources(images:ReferenceImage[]){
 // Only image IDs trigger reads; caption edits and reordering do not reload files.
 const key=images.map(x=>x.id).sort().join(",");
 const [state,setState]=useState<Sources>(initialSources);
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
  let cancelled=false;
  if(!key)return;
  const ids=key.split(",");
  void Promise.all(ids.map(async id=>{
   try{const blob=await readImage(id);if(!blob)return {id,url:""};const url=await imageDataUrl(blob);
    await new Promise<void>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve();image.onerror=()=>reject(new Error("Invalid stored image."));image.src=url;});
    return {id,url};
   }catch{return {id,url:""};}
  })).then(rows=>{if(!cancelled)setState({key,urls:Object.fromEntries(rows.filter(x=>x.url).map(x=>[x.id,x.url])),missing:rows.filter(x=>!x.url).map(x=>x.id)});});
  return()=>{cancelled=true;};
 },[key,retry]);
 const ready=!key||state.key===key;
 return {urls:key&&ready?state.urls:{},missing:key&&ready?state.missing:[],ready,retry:()=>setRetry(n=>n+1)};
}
type Props={gallery:ReferenceGallery;onChange:(value:ReferenceGallery)=>void;onUpload:(files:File[])=>void;busy:boolean;message:string;urls:Record<string,string>;missing:string[];ready:boolean;onRetry:()=>void};
export function ReferenceImages({gallery,onChange,onUpload,busy,message,urls,missing,ready,onRetry}:Props){
 const input=useRef<HTMLInputElement>(null);
 const [dragging,setDragging]=useState(false);
 const patch=(id:string,p:Partial<ReferenceImage>)=>onChange({...gallery,images:gallery.images.map(x=>x.id===id?{...x,...p}:x)});
 const drop=(e:DragEvent<HTMLDivElement>)=>{e.preventDefault();setDragging(false);if(!busy)onUpload(Array.from(e.dataTransfer.files));};
 return <section className={styles.panel}><div className={styles.line}><h2>Reference images</h2><span className={styles.muted}>{gallery.images.length} / {MAX_IMAGES}</span></div>
  <p className={styles.muted}>Optional supporting photos for this quotation. Use authorized sample images only; do not upload confidential documents or personal information. Files stay in this browser and are not sent to a server.</p>
  <div className={styles.referenceDrop} data-dragging={dragging} onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect=busy?"none":"copy";if(!busy)setDragging(true);}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setDragging(false);}} onDrop={drop}>
   <ImagePlus size={28} aria-hidden="true"/><strong>Drag and drop images here</strong><span className={styles.muted}>JPG, PNG or WebP · up to 15 MB per original file</span>
   <button type="button" disabled={busy||gallery.images.length>=MAX_IMAGES} onClick={()=>input.current?.click()}>{busy?"Optimizing images…":"Choose images"}</button>
   <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e=>{const files=Array.from(e.currentTarget.files||[]);e.currentTarget.value="";onUpload(files);}}/>
   <small className={styles.muted}>Automatically resized and compressed to JPEG; transparent areas become white.</small>
  </div>
  {message&&<p role="status" className={styles.muted}>{message}</p>}
  {!ready&&<p role="status" className={styles.muted}>Loading saved images…</p>}
  {!!missing.length&&<div className={styles.notice} role="alert">Some image files are missing or unavailable in this browser. Retry loading, remove them, or exclude them from the PDF.<div className={styles.actions}><button type="button" onClick={onRetry}>Retry loading</button></div></div>}
  <div className={styles.two}><label className={styles.check}><input type="checkbox" checked={gallery.included} onChange={e=>onChange({...gallery,included:e.target.checked})}/>Include reference images in PDF</label><label className={styles.field}>Image layout<select value={gallery.layout} onChange={e=>onChange({...gallery,layout:e.target.value==="full"?"full":"two"})}><option value="two">Two columns</option><option value="full">Full page (one image per page)</option></select></label></div>
  {gallery.images.map((x,i)=><div key={x.id} className={styles.referenceItem}><div className={styles.referenceThumb}>{urls[x.id]?<img src={urls[x.id]} alt={x.title||"Reference image "+(i+1)}/>:<span>{missing.includes(x.id)?"Image unavailable":"Loading image…"}</span>}</div><div className={styles.stack}><div className={styles.line}><strong>Image {i+1}</strong><small>{Math.ceil(x.bytes/1024)} KB · {x.width} × {x.height}</small></div><label className={styles.field}>Image title<input maxLength={120} placeholder="e.g. Deluxe hotel room" value={x.title} onChange={e=>patch(x.id,{title:e.target.value})}/></label><label className={styles.field}>Caption<textarea rows={2} maxLength={500} placeholder="e.g. Sample twin-sharing accommodation" value={x.caption} onChange={e=>patch(x.id,{caption:e.target.value})}/></label><label className={styles.check}><input type="checkbox" checked={x.included} onChange={e=>patch(x.id,{included:e.target.checked})}/>Include this image in PDF</label><div className={styles.actions}><button type="button" title="Move up" aria-label={"Move image "+(i+1)+" up"} disabled={i===0} onClick={()=>onChange({...gallery,images:moveImage(gallery.images,x.id,-1)})}><ArrowUp size={15}/></button><button type="button" title="Move down" aria-label={"Move image "+(i+1)+" down"} disabled={i===gallery.images.length-1} onClick={()=>onChange({...gallery,images:moveImage(gallery.images,x.id,1)})}><ArrowDown size={15}/></button><button type="button" title="Remove from quotation" aria-label={"Remove image "+(i+1)} onClick={()=>onChange({...gallery,images:gallery.images.filter(y=>y.id!==x.id)})}><Trash2 size={15}/> Remove</button></div></div></div>)}
  {!!gallery.images.length&&<p className={styles.muted}>Save the quotation to retain this image list, order and captions. Excluded images stay attached to the saved quotation.</p>}
 </section>;
}
export function ReferencePreview({gallery,urls}:{gallery:ReferenceGallery;urls:Record<string,string>}){
 const included=printableImages(gallery);
 if(!included.length)return null;
 return <section className="quote-references" aria-label="Reference images">{imageRows(included,gallery.layout).map((row,i)=><div className={"quote-reference-row "+(gallery.layout==="full"?"quote-reference-full":"quote-reference-two")} key={row[0].id}>{i===0&&<h2>Reference images</h2>}<div className="quote-reference-grid">{row.map(x=><figure key={x.id}>{urls[x.id]?<img src={urls[x.id]} alt={x.title||"Reference image"}/>:<p>Reference image unavailable or loading.</p>}{(x.title||x.caption)&&<figcaption>{x.title&&<strong>{x.title}</strong>}{x.caption&&<p>{x.caption}</p>}</figcaption>}</figure>)}</div></div>)}</section>;
}
