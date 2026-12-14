"use client";
import {useDemoRecords} from "./records";
import type {DemoRow} from "@/components/data/DemoRegister";
const seed:DemoRow[]=[];
export const usePRRules=()=>useDemoRecords("met-demo-pr-routing-rules-v1",seed);
