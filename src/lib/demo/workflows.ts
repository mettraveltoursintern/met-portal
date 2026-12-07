"use client";
import {useDemoRecords} from "./records";
import type {DemoRow} from "@/components/data/DemoRegister";
export type CashEntry={id:string;date:string;department:string;description:string;payee:string;mode:string;kind:string;cents:number;requestId:string;relatedId:string;source:string};
export type Liquidation={id:string;entryId:string;date:string;spent:number;returned:number;notes:string;source:string;requestId:string};
const empty:DemoRow[]=[];const cash:CashEntry[]=[];const liquid:Liquidation[]=[];
export const useEstimates=()=>useDemoRecords("met-demo-package-estimates-v1",empty);
export const useOrders=()=>useDemoRecords("met-demo-purchase-orders-v1",empty);
export const useCashEntries=()=>useDemoRecords("met-demo-petty-cash-v1",cash);
export const useLiquidations=()=>useDemoRecords("met-demo-liquidations-v1",liquid);
export const receivedQty=(orders:DemoRow[],assetId:string)=>orders.filter(o=>o.assetId===assetId&&o.status==="Received").reduce((n,o)=>n+Number(o.quantity),0);

export const useBookingDocuments=(kind:number)=>useDemoRecords("met-demo-booking-documents-v1-"+kind,empty);
