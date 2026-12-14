"use client";
import {vendors} from "@/lib/fixtures/vendors";
import {contractedRates} from "@/lib/fixtures/contracted-rates";
import {supplierBookings} from "@/lib/fixtures/procurement";
import {exhibitions} from "@/lib/fixtures/exhibitions";
import {useDemoRecords} from "./records";
import type {DemoRow} from "@/components/data/DemoRegister";
const vendorSeed:DemoRow[]=vendors.map(v=>({id:v.id,code:v.acctNumber,name:v.name,category:v.category,contact:v.contactPerson,email:v.contactEmail,territory:v.coverageTerritory,commissionType:v.commission.type==="percent"?"Percentage":"Other terms",commission:v.commission.type==="percent"?String(v.commission.value):"",terms:v.commission.type==="other"?v.commission.label:"",expiry:v.contractExpiry,rating:v.rating===null?"":String(v.rating),status:v.status==="active"?"Active":v.status==="for-evaluation"?"Under Review":"Inactive",source:""}));
const rateSeed:DemoRow[]=contractedRates.map(r=>({id:r.id,vendorId:vendors.find(v=>v.name===r.partner)?.id||"",partner:r.partner,category:r.category,destination:"",tier:"",package:r.inclusions,rateType:r.rateType,start:r.contractStart,end:r.contractEnd,net:String(r.netRate),selling:String(r.sellingRate),currency:r.currency,unit:r.unit,inclusions:r.inclusions,source:"",sourceName:r.sourceDocument,status:r.status==="active"?"Active":r.status==="expiring"?"Expiring Soon":"For Renewal"}));
const bookingSeed:DemoRow[]=supplierBookings.map(b=>({id:b.id,reference:b.reference,date:b.requestDate,pax:String(b.guestCount),vendorId:"",supplier:b.supplierName,contact:b.supplierContact,dates:b.serviceDates,category:b.category,inclusions:b.inclusions,cost:String(b.agreedCost),currency:b.currency,status:b.status[0].toUpperCase()+b.status.slice(1),rateId:"",quantity:"",source:""}));
const exhibitionSeed:DemoRow[]=exhibitions.map(e=>({id:e.id,code:e.code,name:e.name,scope:e.scope,venue:e.venue,location:e.location,start:e.startDate,end:e.endDate,year:e.startDate.slice(0,4),quarter:"Q"+Math.ceil(Number(e.startDate.slice(5,7))/3),lead:e.lead,team:e.team.join(", "),booth:e.boothRef,budget:String(e.totalBudget),committed:String(e.committed),status:e.status==="confirmed"?"Confirmed":e.status==="planning"?"Planning":"Under Review",source:""}));
export const useVendors=()=>useDemoRecords("met-demo-vendors-v1",vendorSeed);
export const useRates=()=>useDemoRecords("met-demo-rates-v1",rateSeed);
export const useBookings=()=>useDemoRecords("met-demo-supplier-bookings-v1",bookingSeed);
export const useExhibitions=()=>useDemoRecords("met-demo-exhibitions-v1",exhibitionSeed);

const vendorComplianceSeed:DemoRow[]=[];
export const useVendorAccreditations=()=>useDemoRecords("met-demo-vendor-accreditations-v1",vendorComplianceSeed);
export const useVendorEvaluations=()=>useDemoRecords("met-demo-vendor-evaluations-v1",vendorComplianceSeed);
