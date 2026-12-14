// Synthetic Phase 1 validation only. No real entry requirements or authorization.
export type TravelCase={destination:string;transit:string;purpose:string;arrival:string;departure:string};
export type Traveler={id:string;nationality:string;issuer:string;passportType:string;residency:string;passportExpiry:string;visa:string;visaFrom:string;visaUntil:string;reviewed:boolean};
export type TravelReview={context:TravelCase;travelers:Traveler[];signature:string};
export type Check={status:"Verification required"|"Action required"|"Demo checks met";reasons:string[]};
export const blankCase:TravelCase={destination:"",transit:"",purpose:"",arrival:"",departure:""};
export const blankTraveler=(id:string):Traveler=>({id,nationality:"",issuer:"",passportType:"",residency:"",passportExpiry:"",visa:"",visaFrom:"",visaUntil:"",reviewed:false});
export const sampleRule={id:"DEMO-RULE-001",version:1,destination:"Demo destination A",nationality:"Demo nationality A",issuer:"Demo issuer A",passportType:"Ordinary",residency:"None",transit:"Direct",purpose:"Tourism",validityDays:90,visaRequired:true,source:"Fictional training scenario — not a government or airline source",effectiveFrom:"2027-01-01",effectiveUntil:"2027-12-31"} as const;
export const referenceIds=(v?:string)=>Array.from(new Set((v||"").split(",").map(x=>x.trim()).filter(Boolean)));
export const approvedPurchase=(r:{type:string;status:string})=>r.type==="Purchase request"&&r.status==="Approved";
export function linkError(value:string|undefined,requests:{id:string;type:string;status:string}[]){
 return referenceIds(value).some(id=>!requests.some(r=>r.id===id&&approvedPurchase(r)))?"Select only currently approved sample purchase requests, or clear invalid links.":undefined;
}
export function bookingLinkError(quoteId:string|undefined,bookingId:string|undefined,bookings:{id:string;quotationId?:string;status?:string}[]){
 if(!bookingId)return undefined;
 const b=bookings.find(x=>x.id===bookingId);
 if(!b||b.status==="Cancelled")return "Select an available supplier booking or clear the link.";
 if(quoteId&&b.quotationId!==quoteId)return "Choose a supplier booking linked to this quotation, or clear one of the links.";
 return undefined;
}
export function bookingSignature(row:Record<string,string>){
 return JSON.stringify([row.dates||"",row.destination||"",row.service||"",row.pax||"",row.bookingId||"",row.quotationId||""]);
}
function dateValue(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return NaN;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s?d.getTime():NaN;}
export function evaluateTraveler(c:TravelCase,t:Traveler):Check{
 const pending=(...reasons:string[]):Check=>({status:"Verification required",reasons});
 const fail=(...reasons:string[]):Check=>({status:"Action required",reasons});
 const start=dateValue(c.arrival),end=dateValue(c.departure),expiry=dateValue(t.passportExpiry);
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<start)return pending("Enter a valid fictional itinerary.");
 if(!t.reviewed)return pending("Review the sample document values first.");
 if(!Number.isFinite(expiry))return pending("Passport expiry is missing or invalid.");
 if(expiry<end)return fail("Sample passport expires before the itinerary ends.");
 const r=sampleRule;
 if(c.destination!==r.destination||c.transit!==r.transit||c.purpose!==r.purpose||t.nationality!==r.nationality||t.issuer!==r.issuer||t.passportType!==r.passportType||t.residency!==r.residency||c.arrival<r.effectiveFrom||c.departure>r.effectiveUntil)return pending("No applicable verified fictional rule for this context. Real travel requirements require staff verification.");
 const reasons:string[]=[];
 if(expiry<end+r.validityDays*86400000)reasons.push("Sample rule requires 90 days of passport validity after departure.");
 if(t.visa==="Missing")reasons.push("Sample rule requires a visa.");
 else if(t.visa!=="Present"){if(reasons.length)return fail(...reasons);return pending("Sample visa evidence has not been verified.");}
 else {const from=dateValue(t.visaFrom),until=dateValue(t.visaUntil);if(!Number.isFinite(from)||!Number.isFinite(until)){if(reasons.length)return fail(...reasons);return pending("Enter the sample visa validity dates.");}if(from>start||until<end||until<from)reasons.push("Sample visa validity does not cover the itinerary.");}
 return reasons.length?fail(...reasons):{status:"Demo checks met",reasons:["Fictional scenario checks met; not an entry or ticketing clearance."]};
}
export function parseReview(value:string|undefined):TravelReview|null{
 try{const x=JSON.parse(value||"null");if(!x||typeof x.signature!=="string"||!x.context||!Array.isArray(x.travelers)||x.travelers.length>50)return null;
 if(!Object.keys(blankCase).every(k=>typeof x.context[k]==="string")||!x.travelers.every((t:Traveler)=>t&&Object.keys(blankTraveler("")).every(k=>typeof t[k as keyof Traveler]===(k==="reviewed"?"boolean":"string"))))return null;
 return x as TravelReview;}catch{return null;}
}
export function reviewStatus(row:Record<string,string>):string{
 const review=parseReview(row.travelReview);
 if(!review||!review.travelers.length)return "Not checked";
 if(review.signature!==bookingSignature(row))return "Revalidation required";
 const checks=review.travelers.map(t=>evaluateTraveler(review.context,t));
 if(checks.some(x=>x.status==="Action required"))return "Action required";
 if(checks.some(x=>x.status==="Verification required")||!row.pax||Number(row.pax)!==review.travelers.length)return "Verification required";
 return "Demo checks met";
}
