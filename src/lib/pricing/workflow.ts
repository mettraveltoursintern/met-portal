import type {CategoryId} from "./engine";
export const UNIT_BASES:Record<CategoryId,readonly string[]>={
 flights:["Per ticket","Per passenger","Per baggage item","Per booking"],
 accommodations:["Per room","Per room-night","Per guest","Per night","Per booking"],
 tours:["Per person","Per group","Per activity","Per booking"],
 transport:["Per vehicle","Per trip","Per day","Per vehicle / trip","Per booking"],
 extras:["Per person","Per policy","Per application","Per item","Fixed cost","Per booking"]
};
export function quantityWarning(item:{category:CategoryId;qty:string;unitBasis?:string;bookingId?:string},pax:number):string|null{
 if(item.bookingId||!Number.isSafeInteger(pax)||pax<1||!item.qty.trim())return null;
 const qty=Number(item.qty);
 if(!Number.isFinite(qty)||qty<=0)return null;
 const basis=(item.unitBasis||"").trim().toLowerCase().replace(/\s+/g," ");
 if(item.category==="flights"&&basis==="per ticket"&&qty>pax)return "This package has "+pax+" passenger(s) and "+qty+" tickets. Verify whether extra tickets or flight segments are intended.";
 if(["per passenger","per person","per traveler","per guest","per policy","per application"].includes(basis)&&qty!==pax)return "Quantity ("+qty+") differs from passenger count ("+pax+"). Verify coverage, multiple services or partial groups.";
 return null;
}
export function saveIssues(input:{name:string;client:string;currency:string;fxNote:string;errors:string[];selling:number|null;itemIds?:string[]}){
 const issues:{field:string;message:string}[]=[];
 if(!input.name.trim())issues.push({field:"costing-name",message:"Enter a package name."});
 if(!input.client.trim())issues.push({field:"costing-client",message:"Enter a fictional client or group."});
 if(input.currency==="USD"&&!input.fxNote.trim())issues.push({field:"costing-fx-note",message:"Enter the exchange-rate source and date."});
 for(const message of input.errors){
  let field="costing-items";
  if(message.startsWith("Passenger count"))field="costing-pax";
  else if(message.startsWith("Enter a positive USD/PHP"))field="costing-fx";
  else if(message.startsWith("Tax + service"))field="costing-tax";
  else if(message.startsWith("Margin floor"))field="costing-floor";
  else {const match=message.match(/^Item (\d+): (.*)/);if(match){const id=input.itemIds?.[Number(match[1])-1];const suffix=match[2].startsWith("Description")?"name":match[2].startsWith("Enter a positive quantity")?"qty":match[2].startsWith("Enter a nonnegative")?"cost":match[2].startsWith("Enter markup")?"markup":null;if(id&&suffix)field="costing-item-"+id+"-"+suffix;}}
  issues.push({field,message});
 }
 if(!input.errors.length&&(input.selling===null||input.selling<=0))issues.push({field:"costing-items",message:"A saved costing requires a positive package selling price."});
 return issues;
}
