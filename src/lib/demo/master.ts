"use client";
import { services,type Service } from "@/lib/fixtures/services";
import { useDemoRecords } from "./records";
export type Department={id:string;name:string;description:string;active:boolean};
const departments:Department[]=[{id:"operations",name:"Operations",description:"Proposed demo department",active:true},{id:"marketing",name:"Marketing",description:"Proposed demo department",active:true},{id:"administration",name:"Administration",description:"Proposed demo department",active:true},{id:"finance",name:"Finance",description:"Proposed demo department",active:true},{id:"hr",name:"HR",description:"Proposed demo department",active:true}];
export function useServiceCatalog(){return useDemoRecords<Service>("met-demo-service-catalog-v2",services);}
export function useDepartments(){return useDemoRecords<Department>("met-demo-departments-v1",departments);}
