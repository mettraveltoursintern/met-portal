"use client";
import {useDemoRecords} from "./records";
import type {DemoRow} from "@/components/data/DemoRegister";
const seed:DemoRow[]=[];
export const useSupplierPayables=()=>useDemoRecords("met-demo-supplier-payables-v1",seed);
