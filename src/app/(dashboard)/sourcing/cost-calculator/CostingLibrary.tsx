"use client";
import {confirmDialog} from "@/components/ui/confirm";
import {Select} from "@/components/ui/Select";
import {CURRENCY_LABELS} from "@/lib/form-options";
import {useState} from "react";
import {Trash2} from "lucide-react";
import {CompactTabs} from "@/components/data/CompactNavigation";
import {Modal} from "@/components/ui/Modal";
import {CATEGORIES,type CategoryId} from "@/lib/pricing/engine";
import {FIELD_LABELS,emptyPresetLine,lineError,templateError,reusableLine,matchingSuppliers,type FieldKind,type ItemPreset,type LibraryEntry,type PackageTemplate,type PresetLine,type SupplierRecord} from "@/lib/pricing/library";
import base from "@/components/data/OperationalDraft.module.css";
import styles from "./page.module.css";
import {UnitBasisField} from "./UnitBasisField";

export function SupplierSelect({vendors,category,value,onChange,disabled=false,manualLabel="Manual / unlisted supplier"}:{vendors:SupplierRecord[];category:CategoryId;value:string;onChange:(value:string)=>void;disabled?:boolean;manualLabel?:string}){
 const available=matchingSuppliers(vendors,category);
 const existing=vendors.find(v=>v.id===value);
 return <Select aria-label="Supplier" value={value} disabled={disabled} onChange={e=>onChange(e.target.value)}>
  <option value="">{manualLabel}</option>
  {available.map(v=><option key={v.id} value={v.id}>{v.name||v.id}{v.status&&v.status!=="Active"?" · "+v.status:""}</option>)}
  {value&&!available.some(v=>v.id===value)&&<option value={value}>{existing?.name||"Previously linked supplier"} · existing reference</option>}
 </Select>;
}
const categoryLabel=(id:CategoryId)=>CATEGORIES.find(c=>c.id===id)?.short||id;
const fields=Object.keys(FIELD_LABELS) as FieldKind[];
const emptyTemplate=():PackageTemplate=>({kind:"template",id:"",name:"",packageName:"",packageType:"",destination:"",currency:"PHP",items:[]});
const same=(a:string,b:string)=>a.trim().toLowerCase()===b.trim().toLowerCase();
const examples:Record<CategoryId,{description:string;details:string;basis:string}>={
 flights:{description:"Round-trip airfare",details:"Economy, 20 kg baggage",basis:"Per ticket"},
 accommodations:{description:"Deluxe hotel room",details:"Twin sharing, breakfast included",basis:"Per room-night"},
 tours:{description:"Guided city tour",details:"Half-day, entrance included",basis:"Per traveler"},
 transport:{description:"Airport transfer",details:"12-seater van, round trip",basis:"Per vehicle / trip"},
 extras:{description:"Travel insurance",details:"5-day coverage",basis:"Per policy"}
};
function ItemEditor({value,onChange,vendors,validation=false,fieldPrefix="item-preset"}:{value:PresetLine;onChange:(value:PresetLine)=>void;vendors:SupplierRecord[];validation?:boolean;fieldPrefix?:string}){
 const patch=(p:Partial<PresetLine>)=>onChange({...value,...p});
 const missingName=validation&&!value.description.trim();
 const invalidMarkup=validation&&!!value.markup.trim()&&(!Number.isFinite(Number(value.markup))||Number(value.markup)<0||Number(value.markup)>1000);
 const hint=examples[value.category];
 return <div className={styles.libraryFields}>
  <label>Category<Select value={value.category} onChange={e=>patch({category:e.target.value as CategoryId,vendorId:"",unitBasis:""})}>{CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</Select></label>
  <label>Item / service *<input id={fieldPrefix+"-name"} aria-required="true" aria-invalid={missingName} aria-describedby={missingName?fieldPrefix+"-name-error":undefined} placeholder={"e.g. "+hint.description} value={value.description} onChange={e=>patch({description:e.target.value})}/>{missingName&&<small className={styles.fieldError} id={fieldPrefix+"-name-error"}>Enter an item or service name.</small>}</label>
  <label>Specifications<input placeholder={"e.g. "+hint.details} value={value.details} onChange={e=>patch({details:e.target.value})}/></label>
  <UnitBasisField key={value.category} category={value.category} value={value.unitBasis} onChange={unitBasis=>patch({unitBasis})}/>
  <label>Preferred supplier (optional)<SupplierSelect vendors={vendors} category={value.category} value={value.vendorId} onChange={vendorId=>patch({vendorId})} manualLabel="No preferred supplier"/></label>
  <label>Custom markup % (optional)<input id={fieldPrefix+"-markup"} aria-invalid={invalidMarkup} aria-describedby={invalidMarkup?fieldPrefix+"-markup-error":undefined} type="number" min="0" max="1000" step="any" placeholder="Use segment recommendation" value={value.markup} onChange={e=>patch({markup:e.target.value})}/>{invalidMarkup&&<small className={styles.fieldError} id={fieldPrefix+"-markup-error"}>Enter a markup from 0 to 1,000%.</small>}</label>
 </div>;
}
export function CostingLibrary({entries,save,vendors,initialTemplate,onUseTemplate,onUseItem,onUseField}:{entries:LibraryEntry[];save:(rows:LibraryEntry[])=>boolean;vendors:SupplierRecord[];initialTemplate:PackageTemplate|null;onUseTemplate:(value:PackageTemplate)=>void;onUseItem:(value:ItemPreset)=>void;onUseField:(kind:FieldKind,value:string)=>void}){
 const [tab,setTab]=useState(initialTemplate?"templates":"fields");
 const [message,setMessage]=useState("");
 const [fieldEdit,setFieldEdit]=useState<{id:string;kind:FieldKind;value:string}|null>(null);
 const [itemEdit,setItemEdit]=useState<ItemPreset|null>(null);
 const [templateEdit,setTemplateEdit]=useState<PackageTemplate|null>(initialTemplate);
 const [filter,setFilter]=useState("all");
 const [templateAttempted,setTemplateAttempted]=useState(false);
 const [itemAttempted,setItemAttempted]=useState(false);
 const [templateSaveError,setTemplateSaveError]=useState("");
 const [itemSaveError,setItemSaveError]=useState("");
 const [success,setSuccess]=useState("");
 const focusField=(id:string)=>{const field=document.getElementById(id);if(field){field.focus({preventScroll:true});field.scrollIntoView({block:"center",behavior:"instant"});}};
 const itemPresets=entries.filter((x):x is ItemPreset=>x.kind==="item");
 const templates=entries.filter((x):x is PackageTemplate=>x.kind==="template");
 function persist(entry:LibraryEntry){
  if(entry.id&&!entries.some(x=>x.id===entry.id)){setMessage("This entry no longer exists.");return false;}
  const next={...entry,id:entry.id||crypto.randomUUID()};
  if(!save(entry.id?entries.map(x=>x.id===entry.id?next:x):[...entries,next])){setMessage("Browser storage unavailable. Entry not saved.");return false;}
  setMessage("Library entry saved in this browser.");return true;
 }
 async function remove(id:string){
  if(!await confirmDialog("Delete this reusable entry? Existing costing sheets and template copies will not change."))return;
  if(save(entries.filter(x=>x.id!==id))){if(fieldEdit?.id===id)setFieldEdit(null);if(itemEdit?.id===id)setItemEdit(null);if(templateEdit?.id===id)setTemplateEdit(null);setMessage("Library entry deleted.");}else setMessage("Unable to delete library entry.");
 }
 function saveField(){
  if(!fieldEdit)return;const value=fieldEdit.value.trim();
  if(!value){setMessage("Enter a reusable value.");return;}
  if(entries.some(x=>x.kind!=="item"&&x.kind!=="template"&&x.kind===fieldEdit.kind&&x.id!==fieldEdit.id&&same(x.value,value))){setMessage("That value already exists.");return;}
  if(persist({...fieldEdit,value}))setFieldEdit(null);
 }
 function saveItem(){
  if(!itemEdit)return;setItemAttempted(true);setItemSaveError("");setSuccess("");const row=reusableLine(itemEdit),error=lineError(row);
  if(error){setItemSaveError(error);focusField(!row.description.trim()?"item-preset-name":"item-preset-markup");return;}
  if(itemPresets.some(x=>x.id!==itemEdit.id&&x.category===row.category&&same(x.description,row.description)&&same(x.details,row.details))){setItemSaveError("An item with this category, name and specifications already exists.");return;}
  if(persist({...row,id:itemEdit.id,kind:"item"})){setItemEdit(null);setSuccess("Item preset saved successfully.");}else setItemSaveError("Unable to save this entry. Check browser storage and try again.");
 }
 function saveTemplate(){
  if(!templateEdit)return;setTemplateAttempted(true);setTemplateSaveError("");setSuccess("");const t={...templateEdit,name:templateEdit.name.trim(),packageName:templateEdit.packageName.trim(),packageType:templateEdit.packageType.trim(),destination:templateEdit.destination.trim(),items:templateEdit.items.map(reusableLine)};
  const error=templateError(t);if(error){setTemplateSaveError(error);if(!t.name)focusField("template-name");else if(!t.packageName)focusField("template-package-name");else{const i=t.items.findIndex(x=>!!lineError(x));if(i>=0)focusField("template-item-"+i+(t.items[i].description.trim()?"-markup":"-name"));else focusField("template-add-item");}return;}
  if(templates.some(x=>x.id!==t.id&&same(x.name,t.name))){setTemplateSaveError("That template name already exists. Choose a different name.");focusField("template-name");return;}
  if(persist(t)){setTemplateEdit(null);setSuccess("Package template saved successfully. You can now use it in the calculator.");}else setTemplateSaveError("Unable to save this template. Check browser storage and try again.");
 }
 const switchTab=async (next:string)=>{if(next===tab)return;if((fieldEdit||itemEdit||templateEdit)&&!await confirmDialog("Discard unsaved library edits?"))return;setFieldEdit(null);setItemEdit(null);setTemplateEdit(null);setMessage("");setSuccess("");setTab(next);};
 const startField=async (entry:{id:string;kind:FieldKind;value:string})=>{if(fieldEdit&&!await confirmDialog("Discard unsaved entry edits?"))return;setFieldEdit(entry);setMessage("");};
 const startItem=async (entry:ItemPreset)=>{if(itemEdit&&!await confirmDialog("Discard unsaved item edits?"))return;setItemAttempted(false);setItemSaveError("");setSuccess("");setItemEdit(entry);setMessage("");};
 const startTemplate=async (entry:PackageTemplate)=>{if(templateEdit&&!await confirmDialog("Discard unsaved template edits?"))return;setTemplateAttempted(false);setTemplateSaveError("");setSuccess("");setTemplateEdit(structuredClone(entry));setMessage("");};
 const patchTemplate=(p:Partial<PackageTemplate>)=>{setTemplateSaveError("");setTemplateEdit(t=>t?{...t,...p}:t);};
 const confirmUse=async (action:()=>void)=>{if((fieldEdit||itemEdit||templateEdit)&&!await confirmDialog("Leave the library and discard unsaved library edits?"))return;action();};
 return <div className={base.stack}>
  <div className={base.header}><div><h2>Costing library</h2><p>Create reusable values and package structures without saving a transaction. Use fictional data only.</p></div></div>
  
  <CompactTabs label="Library sections" items={[{value:"fields",label:"Package details",count:entries.length-itemPresets.length-templates.length},{value:"items",label:"Cost item presets",count:itemPresets.length},{value:"templates",label:"Package templates",count:templates.length}]} value={tab} onChange={switchTab}/>
  <p role="status" className={base.muted}>{message}</p>
  {tab==="fields"?<div className={styles.libraryGroups}>{fields.map(kind=><section key={kind} className={base.panel}><div className={base.header}><h3>{FIELD_LABELS[kind]}</h3><button type="button" onClick={()=>startField({id:"",kind,value:""})}>+ Add</button></div>
    {entries.filter(x=>x.kind===kind).map(x=>x.kind!=="item"&&x.kind!=="template"&&x.kind===kind&&<div key={x.id} className={styles.libraryRow}><span>{x.value}</span><div className={base.actions}><button type="button" onClick={()=>confirmUse(()=>onUseField(kind,x.value))}>Use</button><button type="button" onClick={()=>startField({...x})}>Edit</button><button type="button" aria-label={"Delete "+x.value} onClick={()=>remove(x.id)}><Trash2 size={15}/></button></div></div>)}
    {!entries.some(x=>x.kind===kind)&&<p className={base.muted}>No reusable entries yet.</p>}
    {fieldEdit?.kind===kind&&<Modal title={fieldEdit.id?"Edit value":"New value"} onClose={()=>setFieldEdit(null)} size="sm"><div className={base.stack}><label>{fieldEdit.id?"Edit value":"New value"}<input value={fieldEdit.value} placeholder={kind==="name"?"e.g. Cebu Group Tour":kind==="packageType"?"e.g. Educational tour":"e.g. Cebu, Philippines"} onChange={e=>setFieldEdit({...fieldEdit,value:e.target.value})}/></label><div className={`${base.actions} ${base.formActions}`}><button type="button" onClick={()=>setFieldEdit(null)}>Cancel</button><button type="button" className={base.primary} onClick={saveField}>Save entry</button></div></div></Modal>}
  </section>)}</div>:tab==="items"?<>
   <div className={base.header}><label>Category<Select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All categories</option>{CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</Select></label><button type="button" className={base.primary} onClick={()=>startItem({...emptyPresetLine(filter==="all"?"flights":filter as CategoryId),kind:"item",id:""})}>+ Add item preset</button></div>
   {itemEdit&&<Modal title={itemEdit.id?"Edit item preset":"New item preset"} onClose={()=>setItemEdit(null)} size="lg"><div className={base.stack}><ItemEditor value={itemEdit} vendors={vendors} validation={itemAttempted} onChange={p=>{setItemSaveError("");setItemEdit({...p,id:itemEdit.id,kind:"item"});}}/>{itemSaveError&&<p className={styles.warning} role="alert">{itemSaveError}</p>}<div className={`${base.actions} ${base.formActions}`}><button type="button" onClick={()=>setItemEdit(null)}>Cancel</button><button type="button" className={base.primary} onClick={saveItem}>Save item preset</button></div></div></Modal>}
   {success&&<p role="status" className={styles.good}>{success}</p>}
   <div className={base.tableWrap}><table><thead><tr><th>Item / specifications</th><th>Category</th><th>Unit basis</th><th>Preferred supplier</th><th>Markup</th><th>Actions</th></tr></thead><tbody>{itemPresets.filter(x=>filter==="all"||x.category===filter).map(x=><tr key={x.id}><td><strong>{x.description}</strong><small>{x.details}</small></td><td>{categoryLabel(x.category)}</td><td>{x.unitBasis||"—"}</td><td>{vendors.find(v=>v.id===x.vendorId)?.name||"—"}</td><td>{x.markup?x.markup+"%":"Recommended"}</td><td><div className={base.actions}><button type="button" onClick={()=>confirmUse(()=>onUseItem(x))}>Use item</button><button type="button" onClick={()=>startItem({...x})}>Edit</button><button type="button" aria-label={"Delete "+x.description} onClick={()=>remove(x.id)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table>{!itemPresets.some(x=>filter==="all"||x.category===filter)&&<p className={base.empty}>No matching item presets.</p>}</div>
  </>:<>
   <div className={base.header}><h3>Reusable package templates</h3><button type="button" className={base.primary} onClick={()=>startTemplate(emptyTemplate())}>+ New template</button></div>
   {templateEdit&&<Modal title={templateEdit.id?"Edit package template":"Create package template"} onClose={()=>setTemplateEdit(null)} size="lg"><div className={base.stack}><p className={base.muted}>Review the structure and descriptions. A template is independent of prior bookings or prices.</p><div className={styles.libraryFields}>
    <label>Template name *<input id="template-name" aria-required="true" aria-invalid={templateAttempted&&!templateEdit.name.trim()} aria-describedby={templateAttempted&&!templateEdit.name.trim()?"template-name-error":undefined} placeholder="e.g. Cebu 4D3N template" value={templateEdit.name} onChange={e=>patchTemplate({name:e.target.value})}/>{templateAttempted&&!templateEdit.name.trim()&&<small id="template-name-error" className={styles.fieldError}>Enter a template name.</small>}</label>
    <label>Package name *<input id="template-package-name" aria-required="true" aria-invalid={templateAttempted&&!templateEdit.packageName.trim()} aria-describedby={templateAttempted&&!templateEdit.packageName.trim()?"template-package-name-error":undefined} placeholder="e.g. Cebu Group Tour" value={templateEdit.packageName} onChange={e=>patchTemplate({packageName:e.target.value})}/>{templateAttempted&&!templateEdit.packageName.trim()&&<small id="template-package-name-error" className={styles.fieldError}>Enter a package name.</small>}</label>
    <label>Package type<input placeholder="e.g. All-inclusive tour" value={templateEdit.packageType} onChange={e=>patchTemplate({packageType:e.target.value})}/></label>
    <label>Destination<input placeholder="e.g. Cebu, Philippines" value={templateEdit.destination} onChange={e=>patchTemplate({destination:e.target.value})}/></label>
    <label>Currency<Select value={templateEdit.currency} onChange={e=>patchTemplate({currency:e.target.value as "PHP"|"USD"})}><option value="PHP">{CURRENCY_LABELS.PHP}</option><option value="USD">{CURRENCY_LABELS.USD}</option></Select></label>
    <label>Add item preset<Select value="" disabled={!itemPresets.length} onChange={e=>{const x=itemPresets.find(x=>x.id===e.target.value);if(x)patchTemplate({items:[...templateEdit.items,reusableLine(x)]});}}><option value="">Choose saved item…</option>{itemPresets.map(x=><option key={x.id} value={x.id}>{categoryLabel(x.category)} · {x.description}</option>)}</Select></label>
   </div>
   {templateEdit.items.map((x,i)=><section className={styles.templateLine} key={i}><div className={base.header}><strong>Item {i+1} · {categoryLabel(x.category)}</strong><button type="button" aria-label={"Remove template item "+(i+1)} onClick={()=>patchTemplate({items:templateEdit.items.filter((_,j)=>j!==i)})}><Trash2 size={15}/></button></div><ItemEditor value={x} vendors={vendors} validation={templateAttempted} fieldPrefix={"template-item-"+i} onChange={p=>patchTemplate({items:templateEdit.items.map((v,j)=>i===j?p:v)})}/></section>)}
   {templateAttempted&&!templateEdit.items.length&&<p className={styles.fieldError}>Add at least one cost item.</p>}
   {templateSaveError&&<p role="alert" className={styles.warning}>{templateSaveError}</p>}
   <div className={`${base.actions} ${base.formActions}`}><button id="template-add-item" type="button" onClick={()=>patchTemplate({items:[...templateEdit.items,emptyPresetLine()]})}>+ Add manual item</button><button type="button" onClick={()=>setTemplateEdit(null)}>Cancel</button><button type="button" className={base.primary} onClick={saveTemplate}>Save package template</button></div></div></Modal>}
   {success&&<p role="status" className={styles.good}>{success}</p>}
   <div className={base.tableWrap}><table><thead><tr><th>Template / package</th><th>Destination</th><th>Currency</th><th>Items</th><th>Actions</th></tr></thead><tbody>{templates.map(x=><tr key={x.id}><td><strong>{x.name}</strong><small>{x.packageName} · {x.packageType}</small></td><td>{x.destination||"—"}</td><td>{x.currency}</td><td>{x.items.length}</td><td><div className={base.actions}><button type="button" onClick={()=>confirmUse(()=>onUseTemplate(x))}>Use template</button><button type="button" onClick={()=>startTemplate(x)}>Edit</button><button type="button" aria-label={"Delete "+x.name} onClick={()=>remove(x.id)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table>{!templates.length&&<p className={base.empty}>No package templates yet.</p>}</div>
  </>}
 </div>;
}
