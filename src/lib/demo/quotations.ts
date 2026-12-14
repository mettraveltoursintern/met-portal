"use client";
import {useDemoRecords} from "./records";
import type {ServiceData} from "@/lib/quotation-schema";
import type {ReferenceGallery} from "@/lib/quotation-images";
export type Day = { route: string; activities: string; date?:string };
export type Flight = { route: string; time: string; date?:string; origin?:string; destination?:string; etd?:string; eta?:string };
export type Service = "tour" | "education" | "transport" | "accommodation" | "ticketing" | "insurance" | "immigration" | "voucher";
export type Quote = {
  title: string; destination: string; packageType: string; dates: string;
  client: string; email: string; phone: string; price: string; reference: string;
  issued: string; meeting: string; coverage: string; days: Day[];
  inclusions: string[]; exclusions: string[]; flights: Flight[];
  notes: string; terms: string; cancellation: string; validity: string;
  extra: Record<string,string>; serviceData?:ServiceData; referenceGallery?:ReferenceGallery;
};
export type QuoteStatus = "Draft" | "Sent (demo)" | "Accepted (demo)" | "Declined (demo)";
export type SavedQuote={id:string;service:Service;quote:Quote;status:QuoteStatus;updated:string;links?:QuoteLinks};
export const quoteStatuses:QuoteStatus[]=["Draft","Sent (demo)","Accepted (demo)","Declined (demo)"];

export type QuoteLinks={accountId:string;vendorId:string;rateId:string;estimateId:string;total:string;directCost:string;basis:string};
export const emptyQuoteLinks:QuoteLinks={accountId:"",vendorId:"",rateId:"",estimateId:"",total:"",directCost:"",basis:""};
export const quoteServiceLabels:Record<Service,string>={tour:"Holiday Packages",education:"Educational Tours",transport:"Transportation Services",accommodation:"Hotel & Resort Accommodation",ticketing:"Flight Booking Services",insurance:"Travel Insurance",immigration:"Visa & Immigration Assistance",voucher:"Flight Confirmation Voucher"};
const seed:SavedQuote[]=[];
export const useQuotations=()=>useDemoRecords("met-demo-quotation-history-v1",seed);
