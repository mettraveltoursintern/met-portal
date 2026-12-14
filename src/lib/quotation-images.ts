// Reference image metadata lives with the existing quotation snapshot.
export type ReferenceImage={id:string;title:string;caption:string;included:boolean;name:string;bytes:number;width:number;height:number};
export type ReferenceGallery={included:boolean;layout:"full"|"two";images:ReferenceImage[]};
export const emptyGallery:ReferenceGallery={included:true,layout:"two",images:[]};
export const MAX_IMAGES=20;
export const MAX_FILE_BYTES=15*1024*1024;
const MAX_SIDE=1600,MAX_OPTIMIZED_BYTES=450*1024;
export function moveImage(images:ReferenceImage[],id:string,direction:-1|1){
 const index=images.findIndex(x=>x.id===id),next=index+direction;
 if(index<0||next<0||next>=images.length)return images;
 const copy=[...images];[copy[index],copy[next]]=[copy[next],copy[index]];return copy;
}
export function printableImages(gallery:ReferenceGallery){return gallery.included?gallery.images.filter(x=>x.included):[];}
export function imageRows(images:ReferenceImage[],layout:ReferenceGallery["layout"]){
 const size=layout==="full"?1:2;
 return Array.from({length:Math.ceil(images.length/size)},(_,i)=>images.slice(i*size,(i+1)*size));
}
function openDatabase():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  if(typeof indexedDB==="undefined"){reject(new Error("Browser image storage is unavailable."));return;}
  const request=indexedDB.open("met-quotation-reference-images-v1",1);
  let settled=false;
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("images"))request.result.createObjectStore("images");};
  request.onerror=()=>{settled=true;reject(request.error||new Error("Unable to open local image storage."));};
  request.onblocked=()=>{settled=true;reject(new Error("Image storage is blocked. Close other MET tabs and try again."));};
  request.onsuccess=()=>{const db=request.result;if(settled){db.close();return;}db.onversionchange=()=>db.close();resolve(db);};
 });
}
export async function storeImage(id:string,blob:Blob):Promise<void>{
 const db=await openDatabase();
 try{await new Promise<void>((resolve,reject)=>{
  const tx=db.transaction("images","readwrite");
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||new Error("Unable to save image in browser storage."));tx.onerror=()=>reject(tx.error||new Error("Unable to save image."));
  // Immutable keys: duplicated/saved quotations can safely share a file.
  tx.objectStore("images").add(blob,id);
 });}finally{db.close();}
}
export async function readImage(id:string):Promise<Blob|null>{
 const db=await openDatabase();
 try{return await new Promise<Blob|null>((resolve,reject)=>{
  const tx=db.transaction("images","readonly"),request=tx.objectStore("images").get(id);
  request.onsuccess=()=>resolve(request.result instanceof Blob?request.result:null);
  request.onerror=()=>reject(request.error||new Error("Unable to read image."));
  tx.onabort=()=>reject(tx.error||new Error("Image read aborted."));
 });}finally{db.close();}
}
export function imageDataUrl(blob:Blob):Promise<string>{
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>typeof reader.result==="string"?resolve(reader.result):reject(new Error("Invalid image data."));reader.onerror=()=>reject(new Error("Unable to read image."));reader.onabort=()=>reject(new Error("Image read cancelled."));reader.readAsDataURL(blob);});
}
function decodeFile(file:File):Promise<HTMLImageElement>{
 return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),image=new Image();image.onload=()=>{URL.revokeObjectURL(url);resolve(image);};image.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Image could not be decoded."));};image.src=url;});
}
export async function optimizeImage(file:File):Promise<{blob:Blob;width:number;height:number}>{
 if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Use JPG, PNG or WebP.");
 if(file.size>MAX_FILE_BYTES)throw new Error("Image exceeds 15 MB.");
 const image=await decodeFile(file);
 if(!image.naturalWidth||!image.naturalHeight)throw new Error("Image has invalid dimensions.");
 let ratio=Math.min(1,MAX_SIDE/Math.max(image.naturalWidth,image.naturalHeight));
 const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");if(!ctx)throw new Error("Image optimization is unavailable.");
 for(let attempt=0;attempt<7;attempt++){
  canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
  ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
  for(const quality of [.84,.72,.60,.48]){
   const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Image compression failed.")),"image/jpeg",quality));
   if(blob.size<=MAX_OPTIMIZED_BYTES)return {blob,width:canvas.width,height:canvas.height};
  }
  ratio*=.78;
 }
 throw new Error("Unable to optimize this image. Try a smaller file.");
}
