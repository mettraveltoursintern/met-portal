"use client";
import {useDemoRecords} from "./records";
export type Day = { route: string; activities: string };
export type Flight = { route: string; time: string };
export type Service = "tour" | "education" | "transport" | "accommodation" | "ticketing";
export type Quote = {
  title: string; destination: string; packageType: string; dates: string;
  client: string; email: string; phone: string; price: string; reference: string;
  issued: string; meeting: string; coverage: string; days: Day[];
  inclusions: string[]; exclusions: string[]; flights: Flight[];
  notes: string; terms: string; cancellation: string; validity: string;
  extra: Record<string,string>;
};
export type QuoteStatus = "Draft" | "Sent (demo)" | "Accepted (demo)" | "Declined (demo)";
export type SavedQuote={id:string;service:Service;quote:Quote;status:QuoteStatus;updated:string;links?:QuoteLinks};
export const quoteStatuses:QuoteStatus[]=["Draft","Sent (demo)","Accepted (demo)","Declined (demo)"];

export type QuoteLinks={accountId:string;vendorId:string;rateId:string;estimateId:string;total:string;directCost:string;basis:string};
export const emptyQuoteLinks:QuoteLinks={accountId:"",vendorId:"",rateId:"",estimateId:"",total:"",directCost:"",basis:""};
export const quoteServiceLabels:Record<Service,string>={tour:"Holiday Packages",education:"Educational Tours",transport:"Transportation Services",accommodation:"Hotel & Resort Accommodation",ticketing:"Flight Booking Services"};
const seed:SavedQuote[]=[];
export const useQuotations=()=>useDemoRecords("met-demo-quotation-history-v1",seed);
