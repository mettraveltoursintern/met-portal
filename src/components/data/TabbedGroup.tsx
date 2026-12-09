"use client";
import {useState} from "react";
import {CompactTabs} from "./CompactNavigation";

export function TabbedGroup({tabs}:{tabs:{key:string;label:string;render:()=>React.ReactNode}[]}){
 const [tab,setTab]=useState(tabs[0]?.key);
 const active=tabs.find(t=>t.key===tab)||tabs[0];
 return <div style={{display:"grid",gap:12}}>
  <CompactTabs label="Sections" items={tabs.map(t=>({value:t.key,label:t.label}))} value={tab} onChange={setTab}/>
  {active&&active.render()}
 </div>;
}
