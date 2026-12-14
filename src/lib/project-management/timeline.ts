import {addDays,dayDiff} from "./model";
export type Zoom="Day"|"Week"|"Month";
const month=(date:string,delta:number)=>{const d=new Date(date.slice(0,7)+"-01T00:00:00Z");d.setUTCMonth(d.getUTCMonth()+delta);return d.toISOString().slice(0,10);};
const monday=(date:string)=>addDays(date,-((new Date(date+"T00:00:00Z").getUTCDay()+6)%7));
export function periodStart(date:string,zoom:Zoom){return zoom==="Month"?month(date,0):zoom==="Week"?addDays(monday(date),-7):addDays(date,-6);}
export function periodDays(first:string,zoom:Zoom){return zoom==="Month"?dayDiff(month(first,4),first):zoom==="Week"?42:14;}
export function movePeriod(first:string,zoom:Zoom,direction:number){return zoom==="Month"?month(first,4*direction):addDays(first,periodDays(first,zoom)*direction);}
export function zoomWidth(zoom:Zoom){return zoom==="Day"?44:zoom==="Week"?20:8;}
export function monthLabel(date:string){return new Intl.DateTimeFormat("en",{month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"));}
export function dateLabel(date:string){return new Intl.DateTimeFormat("en",{month:"short",day:"numeric",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"));}
export function isMonday(date:string){return new Date(date+"T00:00:00Z").getUTCDay()===1;}
export function splitWidth(viewport:number,percent:number){
 const min=viewport<600?Math.min(135,viewport*.45):Math.min(270,viewport*.45);
 const max=Math.max(min,Math.min(viewport*.60,viewport-110));
 return Math.round(Math.max(min,Math.min(max,viewport*percent/100)));
}
export function barGeometry(start:string,end:string,progress:number,first:string,days:number){
 const offset=dayDiff(start,first),duration=dayDiff(end,start)+1;
 const left=Math.max(0,offset),right=Math.min(days,offset+duration),width=Math.max(0,right-left);
 const filled=Math.max(0,Math.min(width,offset+duration*progress/100-left));
 return {left,width,filled};
}
