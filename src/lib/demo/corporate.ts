"use client";
import {companyBrandFixture} from "@/lib/fixtures/company-brand";
import {headquarters} from "@/lib/brand";
import {accreditationDocuments} from "@/lib/fixtures/accreditations";
import {accounts} from "@/lib/fixtures/accounts";
import {hqContacts} from "@/lib/fixtures/hq-contacts";
import {useDemoRecords} from "./records";
import type {DemoRow} from "@/components/data/DemoRegister";
const vision="To be the leading travel agency in the Philippines known for personalized service, data-informed planning, and world-class travel experiences.";
const mission="MET Travel & Tours Corp. (METTT) — executing strategy and achieving growth across domestic and international travel, immigration consultancy, aviation immersion, and corporate travel management.";
const profileSeed:DemoRow[]=[{id:"company",name:"MET Travel & Tours Corp.",tagline:companyBrandFixture.tagline,description:companyBrandFixture.intro,vision,mission,promise:"",source:""}];
const hqSeed:DemoRow[]=[{id:"hq",address:headquarters.address,region:headquarters.region,phones:headquarters.phones.join("\n"),emails:headquarters.emails.join("\n"),social:headquarters.facebookUrl,photo:""}];
const permits:DemoRow[]=accreditationDocuments.map(x=>({id:x.id,title:x.title,issuer:x.issuingBody,reference:x.referenceNumber,category:x.category,issued:"",expiry:x.validUntil,custodian:"",source:"",status:"",notes:"Illustrative legacy dates; confirm the actual document and whether it expires."}));
const accountSeed:DemoRow[]=accounts.map(x=>({id:x.id,name:x.name,category:x.category,industry:x.category==="Sister Company"?"":x.category,relationship:x.relationship,description:x.description,contact:x.contactPerson,phone:x.contactPhone,email:x.contactEmail,status:x.status,source:""}));
const contactSeed:DemoRow[]=hqContacts.map(x=>({id:x.id,name:x.name,position:x.position,department:x.department,phone:x.phone,email:x.email,status:x.status,employeeId:""}));
const empty:DemoRow[]=[];
export const useCompanyProfile=()=>useDemoRecords("met-demo-company-profile-v1",profileSeed);
export const useHq=()=>useDemoRecords("met-demo-hq-v1",hqSeed);
export const usePermits=()=>useDemoRecords("met-demo-permits-v1",permits);
export const useAccounts=()=>useDemoRecords("met-demo-accounts-v1",accountSeed);
export const useContacts=()=>useDemoRecords("met-demo-contacts-v1",contactSeed);
export const useCommitments=()=>useDemoRecords("met-demo-service-commitments-v1",empty);
export function manilaDate(){const p=new Intl.DateTimeFormat("en",{timeZone:"Asia/Manila",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());return ["year","month","day"].map(k=>p.find(x=>x.type===k)?.value||"").join("-");}
export function permitStatus(expiry:string,asOf:string){if(!expiry)return "No expiry entered";const days=(Date.parse(expiry+"T00:00:00Z")-Date.parse(asOf+"T00:00:00Z"))/86400000;if(!Number.isFinite(days))return "Check date";return days<0?"Expired":days<=30?"Expiring soon":"Within validity period";}
