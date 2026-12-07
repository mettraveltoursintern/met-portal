/**
 * MET package pricing — port of the supplied workbook and TypeScript reference.
 * Percentages in this module are fractions (0.15 = 15%). No live FX or tax advice.
 * All calculations are internal review estimates, not approval or accounting.
 */
export type Currency="PHP"|"USD";
export type CategoryId="flights"|"accommodations"|"tours"|"transport"|"extras";
export type ClientSegment="fit"|"b2b"|"corporate"|"group";
export type Scenario="standard"|"peak"|"shoulder"|"low"|"rush"|"volumeTender";
export const CATEGORIES:{id:CategoryId;label:string;short:string;defaultMarkup:number}[]=[
 {id:"flights",label:"Flight Tickets & Baggage",short:"Flights",defaultMarkup:.05},
 {id:"accommodations",label:"Accommodations & Lodging",short:"Accommodation",defaultMarkup:.05},
 {id:"tours",label:"Tours & Sightseeing Activities",short:"Tours",defaultMarkup:.05},
 {id:"transport",label:"Transportation & Transfers",short:"Transport",defaultMarkup:.15},
 {id:"extras",label:"Visas, Travel Insurance & Extras",short:"Extras",defaultMarkup:.20}
];
export const SEGMENTS:Record<ClientSegment,string>={fit:"Walk-in / FIT",b2b:"B2B / Partner Agency",corporate:"Corporate",group:"Private group (15+ pax)"};
export const MARKUP_MATRIX:Record<CategoryId,Record<ClientSegment,number>&{floor:number}>={
 flights:{fit:.20,b2b:.15,corporate:.12,group:.10,floor:.08},
 accommodations:{fit:.25,b2b:.15,corporate:.18,group:.15,floor:.12},
 tours:{fit:.25,b2b:.18,corporate:.20,group:.18,floor:.12},
 transport:{fit:.20,b2b:.15,corporate:.15,group:.15,floor:.10},
 extras:{fit:.30,b2b:.20,corporate:.22,group:.20,floor:.15}
};
export const BLENDED_TARGETS:Record<ClientSegment,{markup:[number,number];margin:[number,number]}>={
 fit:{markup:[.22,.25],margin:[.18,.20]},b2b:{markup:[.15,.17],margin:[.13,.145]},corporate:{markup:[.16,.18],margin:[.138,.153]},group:{markup:[.15,.18],margin:[.13,.153]}
};
export const SCENARIOS:Record<Scenario,{label:string;floor:number;adjustment:string;approver:string;guidance:string}>={
 standard:{label:"Workbook calculator default",floor:.12,adjustment:"No automatic adjustment",approver:"Travel Consultant / Reservations",guidance:"General 12% package gross-margin reference; confirm segment policy."},
 peak:{label:"Peak Holiday Season",floor:.18,adjustment:"+5% to +8% over base",approver:"Senior Consultant",guidance:"Build 5% buffer on flight/hotel quotes; enforce non-refundable terms."},
 shoulder:{label:"Shoulder Season",floor:.14,adjustment:"Standard base matrix",approver:"Standard Consultant",guidance:"Apply standard benchmark percentages."},
 low:{label:"Low / Lean Season",floor:.12,adjustment:"−2% to −3% discount",approver:"Standard Consultant",guidance:"Prefer hotel partner value-adds rather than discounting airfare."},
 rush:{label:"Rush / Last-Minute Booking",floor:.16,adjustment:"+3% to +5% expedite fee",approver:"Operations Lead",guidance:"Within 14 calendar days; workbook calls for immediate full payment before supplier ticket release."},
 volumeTender:{label:"Absolute Floor / Volume Tender",floor:.10,adjustment:"Negotiated",approver:"Managing Director",guidance:"50+ pax corporate bids or competitive tenders; workbook prohibits issue below 10% margin."}
};
export type LineItemInput={id:string;category:CategoryId;description:string;details?:string;qty:number|null;unitCost:number|null;markupPct:number;vendorId?:string;rateId?:string;bookingId?:string;sourceNote?:string};
export type QuoteInput={currency:Currency;pax:number;fxUsdPhp:number;taxServicePct:number;marginFloor:number;items:LineItemInput[]};
export type LineItemResult=LineItemInput&{totalCost:number;unitSellingPrice:number;totalSellingPrice:number;grossProfit:number};
export type Totals={totalCost:number;totalSelling:number;grossProfit:number;effectiveMarkup:number|null;grossMargin:number|null};
// Round half away from zero, including scientific notation. Preserve workbook unit-price rounding.
export function round2(n:number){if(!Number.isFinite(n))throw Error("Non-finite currency value");const [m,e="0"]=Math.abs(n).toString().split("e");const shifted=Number(m+"e"+(Number(e)+2));return Math.sign(n)*Math.round(shifted)/100;}
const finite=(n:number|null):n is number=>typeof n==="number"&&Number.isFinite(n);
const ratio=(a:number,b:number)=>b>0?a/b:null;
export function validateQuote(input:QuoteInput):string[]{
 const errors:string[]=[];
 if(!["PHP","USD"].includes(input.currency))errors.push("Choose PHP or USD.");
 if(!Number.isSafeInteger(input.pax)||input.pax<1||input.pax>1_000_000)errors.push("Passenger count must be a positive whole number (up to 1,000,000).");
 if(input.currency==="USD"&&(!finite(input.fxUsdPhp)||input.fxUsdPhp<=0||input.fxUsdPhp>10000))errors.push("Enter a positive USD/PHP exchange rate (up to 10,000).");
 if(!finite(input.taxServicePct)||input.taxServicePct<0||input.taxServicePct>1)errors.push("Tax + service must be between 0% and 100%.");
 if(!finite(input.marginFloor)||input.marginFloor<0||input.marginFloor>=1)errors.push("Margin floor must be from 0% to below 100%.");
 if(!input.items.length)errors.push("Add at least one cost item.");
 const ids=new Set<string>();const bookings=new Set<string>();
 input.items.forEach((x,i)=>{const prefix="Item "+(i+1)+": ";
 if(!x.id||ids.has(x.id))errors.push(prefix+"Duplicate or missing identifier.");ids.add(x.id);
 if(x.bookingId){if(bookings.has(x.bookingId))errors.push(prefix+"This supplier booking total is already included.");bookings.add(x.bookingId);}
 if(!CATEGORIES.some(c=>c.id===x.category))errors.push(prefix+"Choose a valid category.");
 if(!x.description.trim())errors.push(prefix+"Description required.");
 if(!finite(x.qty)||x.qty<=0||x.qty>1_000_000)errors.push(prefix+"Enter a positive quantity (up to 1,000,000).");
 if(!finite(x.unitCost)||x.unitCost<0||x.unitCost>1_000_000_000)errors.push(prefix+"Enter a nonnegative unit cost (up to 1 billion).");
 if(!finite(x.markupPct)||x.markupPct<0||x.markupPct>10)errors.push(prefix+"Enter markup from 0% to 1,000%.");
 });
 return errors;
}
export function computeLine(item:LineItemInput):LineItemResult{
 if(!finite(item.qty)||item.qty<=0||!finite(item.unitCost)||item.unitCost<0||!finite(item.markupPct)||item.markupPct<0)throw Error("Incomplete or invalid line");
 const totalCost=item.qty*item.unitCost;
 const unitSellingPrice=round2(item.unitCost*(1+item.markupPct));
 const totalSellingPrice=item.qty*unitSellingPrice;
 return {...item,totalCost,unitSellingPrice,totalSellingPrice,grossProfit:totalSellingPrice-totalCost};
}
function totalsOf(lines:LineItemResult[]):Totals{
 const totalCost=lines.reduce((s,x)=>s+x.totalCost,0),totalSelling=lines.reduce((s,x)=>s+x.totalSellingPrice,0),grossProfit=totalSelling-totalCost;
 return {totalCost,totalSelling,grossProfit,effectiveMarkup:ratio(grossProfit,totalCost),grossMargin:ratio(grossProfit,totalSelling)};
}
export function complianceFor(margin:number|null,floor=.12){
 const passed=margin!==null&&Number.isFinite(margin)&&margin>=floor;
 const tier=margin===null?"UNAVAILABLE":!passed?"BELOW_FLOOR":margin>=.18?"EXCELLENT":margin>=.14?"STANDARD":"COMPLIANT";
 return {margin,floor,passed,tier,statusLabel:margin===null?"Margin unavailable":!passed?"Below selected gross-margin floor — review required":tier==="EXCELLENT"?"Excellent margin (18%+)":tier==="STANDARD"?"Standard margin (14%+)":"Meets selected margin floor"};
}
export function computeQuote(input:QuoteInput){
 const errors=validateQuote(input);if(errors.length)throw Error(errors.join("\n"));
 const lines=input.items.map(computeLine);
 const categories=CATEGORIES.map(c=>({id:c.id,label:c.label,...totalsOf(lines.filter(l=>l.category===c.id))}));
 // FIX: sum each actual item once, not the duplicated Wi-Fi and travel kit rows.
 const grand=totalsOf(lines);
 const perPax={cost:grand.totalCost/input.pax,selling:grand.totalSelling/input.pax,profit:grand.grossProfit/input.pax};
 const fx=input.currency==="USD"?input.fxUsdPhp:1;
 const totalCost=round2(grand.totalCost*fx),totalSelling=round2(grand.totalSelling*fx);
 if(!Number.isSafeInteger(Math.round(totalCost*100))||!Number.isSafeInteger(Math.round(totalSelling*100)))throw Error("Package exceeds safe PHP calculation range.");
 // Workbook conversion: round totals and per-pax conversions independently; profit is the difference.
 const perPaxCost=round2(perPax.cost*fx),perPaxSelling=round2(perPax.selling*fx);
 const php={totalCost,totalSelling,grossProfit:round2(totalSelling-totalCost),perPaxCost,perPaxSelling,perPaxProfit:round2(perPaxSelling-perPaxCost)};
 // Workbook's per-pax tax amount is separate from whole-package settlement.
 const perPaxSellingWithTaxPhp=round2((input.currency==="USD"?perPaxSelling:perPax.selling)*(1+input.taxServicePct));
 const totalSellingWithTaxPhp=round2(totalSelling*(1+input.taxServicePct));
 if(!Number.isSafeInteger(Math.round(totalSellingWithTaxPhp*100)))throw Error("Tax-inclusive amount exceeds safe calculation range.");
 const compliance=complianceFor(grand.grossMargin,input.marginFloor);
 return {lines,categories,grand,perPax,php,perPaxSellingWithTaxPhp,totalSellingWithTaxPhp,compliance};
}
export type QuoteResult=ReturnType<typeof computeQuote>;
export const markupToMargin=(m:number)=>m/(1+m);
export const marginToMarkup=(g:number)=>g/(1-g);
export function paymentSchedule(total:number,departure:string,confirmedOn:string){
 if(!finite(total)||total<0||!Number.isSafeInteger(Math.round(total*100)))throw Error("Invalid payment total.");
 const date=(s:string)=>{const d=new Date(s+"T00:00:00Z");if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)throw Error("Enter valid dates.");return d;};
 const dep=date(departure),confirmed=date(confirmedOn);
 if(confirmed>dep)throw Error("Confirmation cannot be after departure.");
 const minus=(n:number)=>new Date(dep.getTime()-n*86400000).toISOString().slice(0,10);
 const cents=Math.round(total*100),first=Math.round(cents*.3),second=Math.round(cents*.4);
 return [{milestone:"Initial deposit (30%)",due:confirmedOn,amount:first/100},{milestone:"Second tranche (40%)",due:minus(45),amount:second/100},{milestone:"Final balance (30%)",due:minus(20),amount:(cents-first-second)/100}];
}
