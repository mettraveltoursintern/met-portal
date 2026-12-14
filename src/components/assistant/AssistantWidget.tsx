"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import Image from "next/image";
import {usePathname,useRouter} from "next/navigation";
import {ArrowUpRight,Maximize2,Minimize2,MessageCircle,Send,SquarePen,X,ThumbsUp,ThumbsDown,Copy,Headset} from "lucide-react";
import avatar from "@/assets/met-avatar.png";
import {useDemoRole,currentRole} from "@/lib/activity-log";
import {confirmDialog} from "@/components/ui/confirm";
import {allowedPath,flows,nextStep,pages,respond,shortcuts,type Action,type FlowId,type Reply} from "@/lib/assistant/engine";
import {useKnowledge,useDemoTickets,supportRoutes,type SupportCategory,type DemoTicket} from "@/lib/assistant/storage";
import type {DemoRole} from "@/lib/portal-index";
import styles from "./Assistant.module.css";

type Message={id:number;question:string;reply:Reply};
type Trouble={id:FlowId;step:number;state:"active"|"resolved"|"escalate";attempted:number};
export function AssistantWidget(){const role=useDemoRole();return <AssistantSession key={role} role={role}/>;}
function AssistantSession({role}:{role:DemoRole}){
 const path=usePathname(),router=useRouter(),[entries]=useKnowledge(),[tickets,saveTickets]=useDemoTickets();
 const [open,setOpen]=useState(false),[large,setLarge]=useState(false),[input,setInput]=useState(""),[messages,setMessages]=useState<Message[]>([]),[trouble,setTrouble]=useState<Trouble|null>(null),[support,setSupport]=useState(false),[category,setCategory]=useState<SupportCategory>("Technical issue"),[ticket,setTicket]=useState<DemoTicket|null>(null),[feedback,setFeedback]=useState<Record<number,string>>({}),[notice,setNotice]=useState("");
 const launcher=useRef<HTMLButtonElement>(null),composer=useRef<HTMLTextAreaElement>(null),end=useRef<HTMLDivElement>(null),seq=useRef(0);
 const page=pages().find(p=>p.href===path);
 useEffect(()=>{if(open)composer.current?.focus();},[open]);
 useEffect(()=>{if(open)end.current?.scrollIntoView({block:"nearest"});},[messages,trouble,support,ticket,open]);
 function close(){setOpen(false);requestAnimationFrame(()=>launcher.current?.focus());}
 function reset(){setInput("");setMessages([]);setTrouble(null);setSupport(false);setTicket(null);setFeedback({});setNotice("");composer.current?.focus();}
 function send(value:string){const q=value.trim().slice(0,600);if(!q)return;const r=respond(q,path,role,entries);const id=++seq.current;setMessages(prev=>[...prev.slice(-39),{id,question:q,reply:r}]);setInput("");setSupport(false);setTicket(null);setNotice("");setTrouble(r.flow?{id:r.flow,step:0,state:"active",attempted:0}:null);}
 function submit(e:FormEvent){e.preventDefault();send(input);}
 async function navigate(action:Action){if(!allowedPath(action.path,currentRole())){setNotice("This page is not available in your current demo role.");return;}if(path==="/sourcing/cost-calculator"&&action.path!==path&&!await confirmDialog("Leave the costing calculator? Unsaved work may require recovery."))return;if(!allowedPath(action.path,currentRole()))return;router.push(action.path);close();}
 function outcome(resolved:boolean){if(!trouble||trouble.state!=="active")return;const result=nextStep(trouble.id,trouble.step,resolved);setTrouble({...trouble,...result,attempted:trouble.attempted+1});}
 function prepare(){setSupport(true);setTicket(null);setNotice("");}
 function saveSupport(){const safePage=page&&allowedPath(page.href,role)?page.href:"/home";const record:DemoTicket={id:"SUP-DEMO-"+crypto.randomUUID().slice(0,8),category,department:supportRoutes[category],page:safePage,summary:trouble?flows[trouble.id].title:category+" on "+(page?.label||"portal"),attempted:trouble?.attempted||0,flow:trouble?.id,created:new Date().toISOString(),status:"Demo open"};if(saveTickets([record,...tickets].slice(0,100))){setTicket(record);setNotice("");}else setNotice("Unable to save the demo request in this browser.");}
 async function copy(text:string){try{await navigator.clipboard.writeText(text);setNotice("Response copied.");}catch{setNotice("Clipboard unavailable. Select the response text to copy it.");}}
 return <div className={styles.widget} onKeyDown={e=>{if(e.key==="Escape"&&open&&!document.querySelector("[data-modal]:not(.motion-leaving)")){e.stopPropagation();close();}}}>
 {!open&&<button ref={launcher} className={styles.launcher} type="button" aria-label="Open MET Assistant" onClick={()=>setOpen(true)}><MessageCircle size={20}/><span>Ask MET</span></button>}
 {open&&<section className={styles.panel} data-large={large} role="region" aria-label="MET Assistant">
 <header className={styles.header}><Image src={avatar} alt="" className={styles.avatar}/><div className={styles.heading}><strong>MET Assistant</strong><small>Help &amp; company knowledge</small></div><button title="New conversation" aria-label="New conversation" onClick={reset}><SquarePen size={17}/></button><button title={large?"Compact view":"Expand"} aria-label={large?"Compact view":"Expand"} onClick={()=>setLarge(v=>!v)}>{large?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button><button title="Minimize assistant" aria-label="Minimize assistant" onClick={close}><X size={19}/></button></header>
 <div className={styles.context}><strong>Demonstration mode</strong><span>{page?.label||"MET Portal"}</span></div>
 <div className={styles.messages} role="log" aria-live="polite" aria-relevant="additions text">
 <div className={styles.welcome}><h2>How can I help you today?</h2><p>Find pages, explore services, get form guidance, or resolve common website issues.</p></div>
 {!messages.length&&<div className={styles.shortcuts}>{shortcuts(path).map(q=><button key={q} onClick={()=>send(q)}>{q}<ArrowUpRight size={14}/></button>)}</div>}
 {messages.map(m=><div key={m.id} className={styles.exchange}><div className={styles.question}>{m.question}</div><div className={styles.answer}><strong>MET Assistant</strong><p>{m.reply.text}</p>{m.reply.source&&<small className={styles.source}>{m.reply.source}</small>}{m.reply.actions?.filter(a=>allowedPath(a.path,role)).map(a=><button className={styles.action} key={a.path} onClick={()=>void navigate(a)}>{a.label}<ArrowUpRight size={15}/></button>)}{m.reply.options?.map(q=><button className={styles.action} key={q} onClick={()=>send(q)}>{q}</button>)}{m.reply.escalate&&<button className={styles.action} onClick={prepare}><Headset size={15}/> Prepare demo support request</button>}<div className={styles.feedback}><button aria-label="Helpful response" aria-pressed={feedback[m.id]==="yes"} onClick={()=>setFeedback(p=>({...p,[m.id]:"yes"}))}><ThumbsUp size={15}/></button><button aria-label="Unhelpful response" aria-pressed={feedback[m.id]==="no"} onClick={()=>setFeedback(p=>({...p,[m.id]:"no"}))}><ThumbsDown size={15}/></button><button aria-label="Copy response" onClick={()=>void copy(m.reply.text)}><Copy size={15}/></button></div></div></div>)}
 {trouble&&<section className={styles.flow}><strong>{flows[trouble.id].title}</strong>{trouble.state==="active"?<><small>Step {trouble.step+1} of {flows[trouble.id].steps.length}</small><p>{flows[trouble.id].steps[trouble.step]}</p><p>Did this resolve your issue?</p><div className={styles.buttons}><button onClick={()=>outcome(true)}>Yes, resolved</button><button onClick={()=>outcome(false)}>Still not working</button></div></>:trouble.state==="resolved"?<p>Issue marked resolved. You can ask another question.</p>:<><p>Available steps exhausted. Staff assistance is recommended.</p><button className={styles.action} onClick={prepare}>Prepare demo support request</button></>}</section>}
 {support&&<section className={styles.flow}><strong>Request staff assistance</strong>{ticket?<><p role="status">Demo request {ticket.id} saved in this browser.</p><small>No staff member was contacted.</small></>:<><label>Concern category<select value={category} onChange={e=>setCategory(e.target.value as SupportCategory)}>{Object.keys(supportRoutes).map(c=><option key={c}>{c}</option>)}</select></label><p>Suggested department: {supportRoutes[category]}</p><p>Affected page: {page?.label||"Portal"}</p><p>Summary: {trouble?flows[trouble.id].title:category+" on "+(page?.label||"portal")}</p><p>Steps attempted: {trouble?.attempted||0}</p><small>Review the generated summary. Only these predefined details are saved; no raw conversation or confidential attachment. Routing is illustrative.</small><div className={styles.buttons}><button onClick={saveSupport}>Save demo request</button><button onClick={()=>setSupport(false)}>Cancel</button></div></>}</section>}
 <div ref={end}/></div>
 <footer className={styles.footer}>{notice&&<p role="status">{notice}</p>}<form onSubmit={submit}><textarea ref={composer} aria-label="Ask MET a question" value={input} maxLength={600} rows={2} placeholder="Ask about the MET portal…" onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send(input);}}}/><button type="submit" aria-label="Send question" disabled={!input.trim()}><Send size={19}/></button></form><small>Demo only · Do not enter confidential information.</small></footer>
 </section>}
 </div>;
}
