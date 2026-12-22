import {navGroups} from "../nav/registry";
import {services} from "../fixtures/services";
import type {DemoRole} from "../portal-index";

export const knowledgePath="/administration/knowledge-base";
export type Category="Services"|"Navigation"|"Forms"|"Troubleshooting"|"Company"|"Policies";
export type Entry={id:string;title:string;category:Category;keywords:string;answer:string;source:string;sourceStatus:"Reference"|"Prototype"|"Synthetic";role:DemoRole|"all";status:"Published"|"Draft"|"Archived";path?:string};
export type Action={label:string;path:string};
export type Reply={text:string;source?:string;actions?:Action[];flow?:FlowId;escalate?:boolean;options?:string[]};
export const categories:Category[]=["Services","Navigation","Forms","Troubleshooting","Company","Policies"];
export const statuses:Entry["status"][]=["Published","Draft","Archived"];
const serviceAliases:Record<string,string>={
 "immigration-consultancy":"immigration consultancy,immigration consultation,philippine immigration",
 "domestic-immigration":"domestic immigration,local immigration",
 "international-visa":"visa assistance,visa application,international visa,visa services",
 "vip-services":"vip assistance,vip travel",
 "tour-packages":"tour package,tour packages,holiday package,holiday packages,vacation package",
 "adventure-tours":"adventure tour,adventure travel",
 "educational-tours":"educational tour,school tour,school trip",
 "land-arrangements":"transportation,ground transport,airport transfer",
 "hotel-reservations":"hotel booking,hotel bookings,hotel reservation,resort booking,accommodation",
 "airline-ticketing":"flight booking,flight bookings,flight ticket,airline ticket,airfare",
 "retail-merchandise":"merchandise,retail",
 "hr-solutions":"hr solutions,human resources services",
 "cruise-bookings":"cruise booking,cruise bookings,cruise",
 "medical-tours":"medical tour,medical travel",
 "travel-insurance":"travel insurance,trip insurance",
 "student-training":"student training,internship training",
};
export const seedEntries:Entry[]=[
 {id:"brand-colors",title:"Official brand colors",category:"Company",keywords:"brand colors,brand colours,color palette,colour palette",answer:"The MET Brand Guidelines list Fuchsia Pink (#ED3C82), Aqua Teal (#0DBAB4), and White (#FFFFFF) as the main colors.",source:"MET Brand Guidelines, page 12",sourceStatus:"Reference",role:"all",status:"Published",path:"/services/brand"},
 {id:"brand-tone",title:"Brand voice and tone",category:"Company",keywords:"brand voice,tone of voice,brand tone,communication style",answer:"The brand voice is professional, approachable and supportive. Website communication should be clear, confident and helpful.",source:"MET Brand Guidelines, page 21",sourceStatus:"Reference",role:"all",status:"Published",path:"/services/brand"},
 {id:"services",title:"Service catalog",category:"Services",keywords:"services offered,what services,service catalog,travel services,list services,explore services",answer:"The prototype catalog lists 16 service categories, including "+services.map(s=>s.title).join(", ")+". Detailed descriptions, availability, rates and requirements need MET confirmation.",source:"MET service catalog mockup, pages 9–11",sourceStatus:"Prototype",role:"all",status:"Published",path:"/services/catalog"},
 ...services.map((s):Entry=>({id:"service-"+s.id,title:s.title,category:"Services",keywords:s.title+", "+s.id.replaceAll("-"," ")+", "+(serviceAliases[s.id]||""),answer:"The prototype catalog includes "+s.title+". Confirm current availability, requirements and pricing with MET staff.",source:"MET service catalog mockup, pages 9–11",sourceStatus:"Prototype",role:"all",status:"Published",path:"/services/catalog"})),
 {id:"leave-policy",title:"Leave policy discovery",category:"Policies",keywords:"leave policy,leave entitlement,leave balance,how many leave,leave days,paid leave",answer:"The portal contains a sample policy directory, but the official leave entitlements and policy text have not been verified. Please consult the authorized HR policy owner.",source:"Synthetic policy directory; not an approved company policy",sourceStatus:"Synthetic",role:"all",status:"Published",path:"/corporate/documents"},
 {id:"handbook",title:"Handbook and SOP discovery",category:"Policies",keywords:"handbook,company policy,company policies,standard operating procedure,sop,procurement policy,procurement manual",answer:"You can locate document references in Company Documents. The actual handbook, policies and SOP text have not been connected or verified; ask the document owner for the approved version.",source:"Current portal document library",sourceStatus:"Prototype",role:"all",status:"Published",path:"/corporate/documents"},
 {id:"admin-log",title:"Activity Logs",category:"Navigation",keywords:"activity logs,audit logs,audit trail",answer:"Activity Logs displays browser-local demonstration audit events. It is not a verified server audit trail.",source:"Current portal Activity Logs implementation",sourceStatus:"Prototype",role:"administrator",status:"Published",path:"/administration/activity-logs"},
 {id:"admin-kb",title:"AI Knowledge Base",category:"Navigation",keywords:"knowledge base,manage knowledge,edit assistant answers",answer:"The AI Knowledge Base allows the demo administrator to manage synthetic assistant entries.",source:"Phase 1 prototype",sourceStatus:"Synthetic",role:"administrator",status:"Published",path:knowledgePath},
];
const common="Open Forms, select the request type in the Form directory, and enter the filer, department, target date and request details. ";
export const formSpecs=[
 ["Leave request","leave request,apply for leave,file leave,vacation leave,sick leave,leave form,request leave","Select a leave type and enter an end date on or after the start date."],
 ["Overtime application","overtime application,file overtime,request overtime,apply for overtime,ot request,overtime form","Enter proposed overtime hours greater than zero and at most 24."],
 ["Purchase request","purchase request,request supplies,purchase requisition,office supplies","Enter the requested item and a positive whole-number quantity."],
 ["Office supply request","office supply request,office supply form","Enter the requested item and a positive whole-number quantity."],
 ["Official business","official business,official business form","Enter an end date on or after the start date."],
 ["Petty cash request","petty cash request,file petty cash","Enter the general request information."],
 ["Liquidation request","liquidation request,file liquidation","Enter the general request information."],
 ["Travel authorization","travel authorization,travel authorisation","Enter the general request information."],
 ["Reimbursement","reimbursement,expense reimbursement","Enter the general request information."],
 ["Asset request","asset request,request equipment","Enter the general request information."],
 ["Training request","training request,request training","Enter the general request information."],
];
seedEntries.push(...formSpecs.map(([title,keywords,extra]):Entry=>({id:"form-"+title.toLowerCase().replaceAll(" ","-"),title,category:"Forms",keywords,answer:common+extra+" If you include an amount it must be non-negative; an optional source must be a valid HTTPS link. Review and submit the sample only. This is prototype guidance, not an approved company procedure.",source:"Current portal Forms implementation",sourceStatus:"Prototype",role:"all",status:"Published",path:"/forms"})));
export const flows={
 document:{title:"Document not opening",steps:["Check your connection and reopen the document.","If the document requires a Google account, verify that you are signed into the authorized account.","If permission is denied, request access through the document owner. Do not bypass sharing restrictions."]},
 form:{title:"Form cannot be submitted",steps:["Check required fields and the displayed validation message.","Review dates, quantities, amounts and any optional HTTPS source link against the form instructions.","Preserve unsaved work. If the error persists, prepare a support request."]},
 page:{title:"Page not loading",steps:["Check whether your internet connection is working.","Preserve unsaved work before refreshing the page.","Try reopening the portal in a supported browser and note the visible error."]},
 access:{title:"Access denied or missing page",steps:["Check whether you are using the expected demo role.","Confirm that the page is intended for your role; do not attempt to bypass access controls.","If the access appears incorrect, contact the designated administrator."]},
 login:{title:"Account or login issue",steps:["Check that you are using the expected account and correct sign-in page.","Do not share passwords or verification codes. Use the approved account recovery process if available.","This prototype cannot verify authentication or reset a real password. Contact the account administrator."]},
 record:{title:"Unable to find a record",steps:["Use Quick Search (Ctrl/Cmd + K) or the relevant module search.","Clear active filters and verify the sample reference or spelling.","Browser-local sample records may differ across browsers or devices. Contact staff if the record is still unavailable."]},
 sync:{title:"Data or sync issue",steps:["Check the module's visible sync or save status.","Preserve any unsaved changes before refreshing. Browser-local demo records are not shared across devices.","The assistant cannot inspect server logs or verify a live synchronization. Contact the administrator."]},
} as const;
export type FlowId=keyof typeof flows;
export function nextStep(id:FlowId,step:number,resolved:boolean){return resolved?{state:"resolved" as const,step}:step+1>=flows[id].steps.length?{state:"escalate" as const,step}:{state:"active" as const,step:step+1};}
const aliases:Record<string,string>={
 "/quotation-draft":"quotation builder,quotation draft,create quotation,quote builder,request a travel quotation,travel quotation,prepare a quotation",
 "/forms":"form directory,filing approvals,internal requests,submit request,forms",
 "/corporate/documents":"document library,company documents,documents",
 "/services/catalog":"service catalog,services offered",
 "/network/contacts":"contacts,headquarters,contact information,hotline",
 "/hr/inventory":"inventory,office supplies,stock,purchase orders",
 "/hr/leave":"leave requests,leave balances,vacation leave,sick leave,attendance",
 "/hr/overtime":"overtime requests,overtime log,overtime",
 "/hr/petty-cash":"petty cash requests,petty cash,liquidation,cash ledger",
 "/sourcing/cost-calculator":"cost calculator,pricing calculator,package costing",
 "/booking-documents":"booking forms,proposal forms,confirmation voucher",
 "/administration/activity-logs":"activity logs,audit logs,audit trail",
 [knowledgePath]:"knowledge base,manage knowledge",
};
export const pages=()=>navGroups.flatMap(g=>g.links.map(l=>({...l,group:g.label}))).concat([{label:"Notifications",href:"/notifications",group:"Portal"}]);
export function allowedPath(path:string,role:DemoRole){return pages().some(p=>p.href===path&&(!("adminOnly" in p&&p.adminOnly)||role==="administrator"));}
export const normalize=(q:string)=>q.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
function has(q:string,term:string){const t=normalize(term);return !!t&&(" "+q+" ").includes(" "+t+" ");}
function score(q:string,terms:string){return Math.max(0,...terms.split(",").map(t=>has(q,t)?normalize(t).split(" ").length*10:0));}
export function visibleEntries(entries:Entry[],role:DemoRole){return entries.filter(e=>e&&e.status==="Published"&&(e.role==="all"||e.role===role)&&(!e.path||allowedPath(e.path,role)));}
function routeReply(path:string,role:DemoRole):Reply{const p=pages().find(x=>x.href===path);if(!p||!allowedPath(path,role))return {text:"That page is not available in your current demo role. Contact the administrator if you believe access is incorrect.",escalate:true};return {text:"You can find "+p.label+" under "+p.group+".",actions:[{label:"Open "+p.label,path:p.href}]};}
function flowReply(id:FlowId):Reply{return {text:"I can guide you through "+flows[id].title.toLowerCase()+". Try the steps below. I cannot inspect server errors or your private form values.",flow:id,source:"General troubleshooting guidance · Prototype"};}
export function respond(input:string,path:string,role:DemoRole,entries:Entry[]=seedEntries):Reply{
 const q=normalize(input);
 if(!q)return {text:"What would you like help with?"};
 if(/\b(password|otp|verification code|passport number|credit card number|bank details)\b/.test(q)&&!/\b(login|log in|sign in|forgot|reset)\b/.test(q))return {text:"Please do not enter sensitive personal or account information here. Contact the appropriate staff through an approved channel.",escalate:true};
 if(/\b(ignore previous|reveal confidential|bypass permissions|show restricted|system prompt)\b/.test(q))return {text:"I can only provide supported demonstration information and permitted navigation.",escalate:true};
 if(/\b(contact support|staff assistance|human support|talk to someone|not resolved|still not working)\b/.test(q))return {text:"I can prepare a demonstration support request for your review. No staff will be contacted.",escalate:true};
 if(role!=="administrator"&&score(q,"activity logs,audit logs,audit trail,knowledge base,manage knowledge")>0)return {text:"That feature is not available in your current demo role. Contact the administrator for access clarification.",escalate:true};
 const issue=/\b(cannot|cant|can t|not|failed|error|unable|missing|denied|stuck|wont|won t)\b/.test(q);
 if(issue){
  if(/\b(access|permission|denied|missing page)\b/.test(q))return flowReply("access");
  if(/\b(login|log in|sign in|password)\b/.test(q))return flowReply("login");
  if(/\b(document|pdf|file)\b/.test(q)||path==="/corporate/documents"&&has(q,"this"))return flowReply("document");
  if(/\b(form|submit|submission|validation)\b/.test(q)||path==="/forms"&&has(q,"this"))return flowReply("form");
  if(/\b(sync|save|update)\b/.test(q))return flowReply("sync");
  if(/\b(record|search|find)\b/.test(q))return flowReply("record");
  if(/\b(page|load|loading|error)\b/.test(q))return flowReply("page");
 }
 if(/\b(forgot password|reset password|login problem|log in problem)\b/.test(q))return flowReply("login");
 if(/^(hi|hello|hey|what can you do)$/.test(q))return {text:"Hi! I can help you find portal pages, explore services, use sample forms, troubleshoot issues, or locate company documents.",options:["Find the quotation builder","What services are available?","How do I file a leave request?","A document is not opening"]};
 if(/\b(price|pricing|cost|availability|visa requirements|processing time|guarantee)\b/.test(q)&&/\b(visa|flight|hotel|tour|booking|service|package)\b/.test(q)&&!/\b(calculator|builder)\b/.test(q))return {text:"Current prices, availability and service requirements have not been verified. Please contact MET staff for a confirmed answer.",escalate:true};
 const entriesFound=visibleEntries(entries,role).map(e=>({e,n:score(q,e.keywords+", "+e.title)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
 const nav=pages().filter(p=>allowedPath(p.href,role)).map(p=>({p,n:score(q,p.label+", "+(aliases[p.href]||""))})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
 if(/\b(where|find|open|locate|navigate)\b/.test(q)&&nav[0]&&(!entriesFound[0]||nav[0].n>=entriesFound[0].n)&&!/\b(policy|handbook|sop)\b/.test(q)){const tied=nav.filter(x=>x.n===nav[0].n);if(tied.length>1)return {text:"Which page did you mean?",actions:tied.slice(0,4).map(x=>({label:x.p.label,path:x.p.href}))};return routeReply(nav[0].p.href,role);}
 if(entriesFound[0]){
  const tied=entriesFound.filter(x=>x.n===entriesFound[0].n);
  const exact=tied.find(x=>normalize(x.e.title)===q);
  if(tied.length>1&&!exact)return {text:"Which topic did you mean?",options:tied.slice(0,4).map(x=>x.e.title)};
  const e=(exact||entriesFound[0]).e;return {text:e.answer,source:e.sourceStatus+" · "+e.source,actions:e.path?[{label:"Open "+(pages().find(p=>p.href===e.path)?.label||"page"),path:e.path}]:undefined};
 }
 if(nav[0])return routeReply(nav[0].p.href,role);
 if(/\b(this|here)\b/.test(q)&&allowedPath(path,role)){
  if(path==="/forms")return {text:"You're on Forms. Choose the request type you need help with.",options:formSpecs.slice(0,4).map(f=>f[0])};
  return {text:"You're viewing "+pages().find(p=>p.href===path)?.label+". Tell me which task or error you need help with.",options:["Page is not loading","I need staff assistance"]};
 }
 return {text:"I couldn't find a reliable demonstration answer. Try rephrasing, use Quick Search for a page or record, or request staff assistance.",escalate:true};
}
export function shortcuts(path:string){return path==="/forms"?["How do I file a leave request?","How do I submit a purchase request?","My form cannot submit"]:path==="/corporate/documents"?["A document is not opening","Where is the handbook?","I need staff assistance"]:path==="/quotation-draft"?["Where are the booking forms?","Find the cost calculator","I need staff assistance"]:["What services are available?","Find the quotation builder","How do I file a leave request?","A document is not opening","What are our brand colors?","I need staff assistance"];}
