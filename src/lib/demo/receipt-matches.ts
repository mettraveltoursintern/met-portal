"use client";
import {useDemoRecords} from "./records";
import type {Receipt} from "@/lib/receipt-matching";
const seed:Receipt[]=[];
export const useReceiptMatches=()=>useDemoRecords("met-demo-receipt-matches-v1",seed);
