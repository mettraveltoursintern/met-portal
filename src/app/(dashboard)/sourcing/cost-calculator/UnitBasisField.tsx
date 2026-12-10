"use client";
import {Select} from "@/components/ui/Select";
import {useState} from "react";
import type {CategoryId} from "@/lib/pricing/engine";
import {UNIT_BASES} from "@/lib/pricing/workflow";
import styles from "./page.module.css";
export function UnitBasisField({category,value,onChange,locked=false}:{category:CategoryId;value:string;onChange:(value:string)=>void;locked?:boolean}){
 const options=UNIT_BASES[category];
 const [forceCustom,setForceCustom]=useState(false);
 const custom=forceCustom||!!value&&!options.includes(value);
 if(locked)return <label>Unit basis (supplier charge)<input value={value} readOnly placeholder="Not specified by source"/></label>;
 return <div className={styles.unitBasis}><label>Unit basis (supplier charge)<Select value={custom?"custom":value} onChange={e=>{const v=e.target.value;if(v==="custom"){setForceCustom(true);if(options.includes(value))onChange("");}else{setForceCustom(false);onChange(v);}}}><option value="">Choose unit basis…</option>{options.map(v=><option key={v} value={v}>{v}</option>)}<option value="custom">Custom unit basis</option></Select></label>{custom&&<label>Custom unit basis<input value={value} placeholder="e.g. Per room per stay" onChange={e=>onChange(e.target.value)}/></label>}</div>;
}
