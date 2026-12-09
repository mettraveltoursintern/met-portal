import {CATEGORIES,MARKUP_MATRIX,type CategoryId,type ClientSegment,type Currency} from "./engine";

export type SupplierRecord={id:string;[key:string]:string|undefined};
export type FieldKind="name"|"packageType"|"destination";
export type FieldPreset={id:string;kind:FieldKind;value:string};
export type PresetLine={category:CategoryId;description:string;details:string;unitBasis:string;vendorId:string;markup:string};
export type ItemPreset=PresetLine&{id:string;kind:"item"};
export type PackageTemplate={id:string;kind:"template";name:string;packageName:string;packageType:string;destination:string;currency:Currency;items:PresetLine[]};
export type LibraryEntry=FieldPreset|ItemPreset|PackageTemplate;
export const FIELD_LABELS:Record<FieldKind,string>={name:"Package names",packageType:"Package types",destination:"Destinations"};
export const isCategory=(value:string):value is CategoryId=>CATEGORIES.some(c=>c.id===value);
export function serviceCategory(value:string):CategoryId|null{
 const key=value.trim().toLowerCase();
 const aliases:Record<CategoryId,string[]>={
 flights:["flight","flights","airline","airlines","airlines & gds","flight tickets & baggage","flight consolidators","ticketing"],
 accommodations:["hotel","hotels","hotels & resorts","accommodation","accommodations","accommodations & lodging","lodging","resorts"],
 tours:["tour","tours","tour operators","tours & sightseeing activities","activity providers"],
 transport:["transport","ground transport","transportation","transport & transfers","transportation & transfers","car rentals"],
 extras:["visa","visa agencies","insurance","travel insurance","visas, travel insurance & extras","travel accessories","extras"]
 };
 return CATEGORIES.find(c=>aliases[c.id].includes(key))?.id??null;
}
export function supportedCategories(v:SupplierRecord):CategoryId[]{
 if(v.serviceCategories!==undefined&&v.serviceCategories.trim()!==""){
  return [...new Set(v.serviceCategories.split(",").map(x=>x.trim()).filter(isCategory))];
 }
 const inferred=serviceCategory(v.category||"");
 return inferred?[inferred]:[];
}
export function matchingSuppliers(vendors:SupplierRecord[],category:CategoryId){
 return vendors.filter(v=>v.status!=="Inactive"&&supportedCategories(v).includes(category));
}
export const emptyPresetLine=(category:CategoryId="flights"):PresetLine=>({category,description:"",details:"",unitBasis:"",vendorId:"",markup:""});
// Deliberate allowlist: no transaction cost, quantity, booking ID or source record survives.
export function reusableLine(line:{category:CategoryId;description:string;details?:string;unitBasis?:string;vendorId?:string;markup?:string}):PresetLine{
 return {category:line.category,description:line.description.trim(),details:(line.details||"").trim(),unitBasis:(line.unitBasis||"").trim(),vendorId:line.vendorId||"",markup:(line.markup||"").trim()};
}
export function lineError(line:PresetLine):string|undefined{
 if(!isCategory(line.category))return "Choose a cost category.";
 if(!line.description.trim())return "Enter an item or service name.";
 if(line.markup.trim()&&(!Number.isFinite(Number(line.markup))||Number(line.markup)<0||Number(line.markup)>1000))return "Custom markup must be between 0 and 1,000%.";
}
export function materializePreset(line:PresetLine,segment:ClientSegment,vendors:SupplierRecord[]){
 const p=reusableLine(line);
 const vendorId=matchingSuppliers(vendors,p.category).some(v=>v.id===p.vendorId)?p.vendorId:"";
 return {category:p.category,description:p.description,details:p.details,unitBasis:p.unitBasis,vendorId,manualSupplier:"",qty:"",unitCost:"",markup:p.markup||String(Number((MARKUP_MATRIX[p.category][segment]*100).toFixed(6))),rateId:"",bookingId:"",sourceNote:""};
}
export function templateError(t:PackageTemplate):string|undefined{
 if(!t.name.trim())return "Enter a template name.";
 if(!t.packageName.trim())return "Enter a package name.";
 if(t.currency!=="PHP"&&t.currency!=="USD")return "Choose PHP or USD.";
 if(!t.items.length)return "Add at least one cost item.";
 for(const [i,item] of t.items.entries()){const error=lineError(item);if(error)return "Item "+(i+1)+": "+error;}
}
