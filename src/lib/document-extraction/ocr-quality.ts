import {mrzCandidates,type Box,type SourceLine} from "./core";
export function mrzRetryRegions(lines:SourceLine[],page:number):Box[]{
 const pageLines=lines.filter(l=>l.page===page&&!l.recognitionPass);
 const pairs=mrzCandidates(pageLines);
 if(pairs.length===1&&Object.values(pairs[0].parsed.checks).every(Boolean))return [];
 const hints=pageLines.filter(l=>l.box&&(l.text.match(/</g)?.length??0)>=3&&l.text.replace(/\s/g,"").length>=20);
 const regions:Box[]=[];
 if(hints.length){
  const boxes=hints.map(l=>l.box!);const top=Math.max(0,Math.min(...boxes.map(b=>b[1]))-.075),bottom=Math.min(1,Math.max(...boxes.map(b=>b[1]+b[3]))+.075);
  if(bottom-top<=.55)regions.push([0,top,1,bottom-top]);
 }
 if(!regions.length||regions[0][1]<.55)regions.push([0,.55,1,.45]);
 return regions.slice(0,2);
}
export function remapCropBox(box:Box,region:Box):Box{return [region[0]+box[0]*region[2],region[1]+box[1]*region[3],box[2]*region[2],box[3]*region[3]];}
export function imageQualitySignals(rgba:Uint8ClampedArray,width:number,height:number){
 if(width<3||height<3||rgba.length!==width*height*4)return {softness:null,edgeSamples:0};
 const gray=new Float32Array(width*height);for(let i=0;i<gray.length;i++)gray[i]=.299*rgba[4*i]+.587*rgba[4*i+1]+.114*rgba[4*i+2];
 let gradients=0,curvature=0,edgeSamples=0;
 for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
  const i=y*width+x,g=gray[i],dx=Math.abs(gray[i+1]-g)+Math.abs(g-gray[i-1]),dy=Math.abs(gray[i+width]-g)+Math.abs(g-gray[i-width]),edge=dx+dy;
  if(edge<16)continue;edgeSamples++;gradients+=edge;curvature+=Math.abs(gray[i-1]+gray[i+1]-2*g)+Math.abs(gray[i-width]+gray[i+width]-2*g);
 }
 return {softness:edgeSamples>=30?curvature/gradients:null,edgeSamples};
}

/** Advisory threshold, evaluated on fresh synthetic layouts, not calibrated for real cameras. */
export const SOFT_EDGE_THRESHOLD=0.50;
export function shouldWarnSoftEdges(softness:number|null):boolean{return softness!==null&&Number.isFinite(softness)&&softness<SOFT_EDGE_THRESHOLD;}
