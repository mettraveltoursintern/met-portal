"use client";
import {useDemoRecords} from "@/lib/demo/records";
import {seedEntries,type Entry,type FlowId} from "./engine";
export const KNOWLEDGE_KEY="met-assistant-knowledge-demo-v1";
export const SUPPORT_KEY="met-assistant-support-demo-v1";
export type DemoTicket={id:string;category:string;department:string;page:string;summary:string;attempted:number;flow?:FlowId;created:string;status:"Demo open"};
const empty:DemoTicket[]=[];
export function useKnowledge(){return useDemoRecords<Entry>(KNOWLEDGE_KEY,seedEntries);}
export function useDemoTickets(){return useDemoRecords<DemoTicket>(SUPPORT_KEY,empty);}
export const supportRoutes={"Technical issue":"System Administrator","Form assistance":"Relevant form owner / HR & Admin","Service inquiry":"Sales & Marketing","Booking concern":"Booking & Ticketing","Policy clarification":"Relevant policy owner","Financial concern":"Finance"} as const;
export type SupportCategory=keyof typeof supportRoutes;
