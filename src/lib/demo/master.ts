"use client";
import {useMemo} from "react";
import { services,type Service } from "@/lib/fixtures/services";
import {departmentDefaults,reconcileDepartments,type Department} from "./departments.mjs";
import { useDemoRecords } from "./records";
export type {Department} from "./departments.mjs";
export function useServiceCatalog(){return useDemoRecords<Service>("met-demo-service-catalog-v2",services);}
export function useDepartments(){
 const [stored,save]=useDemoRecords<Department>("met-demo-departments-v1",departmentDefaults);
 // No writes on render. When the user saves a department, the complete
 // reconciled list is saved under the existing key with the normal audit path.
 const rows=useMemo(()=>reconcileDepartments(stored),[stored]);
 return [rows,save] as const;
}
