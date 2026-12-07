"use client";
import { createContext,useContext,type ReactNode } from "react";
export type Identity={name:string;email:string;organization:string;organizationId:string;accessLevel:"owner"|"member";userId:string};
const IdentityContext=createContext<Identity|null>(null);
export function IdentityProvider({identity,children}:{identity:Identity;children:ReactNode}){return <IdentityContext.Provider value={identity}>{children}</IdentityContext.Provider>;}
export function useIdentity(){const identity=useContext(IdentityContext);if(!identity)throw new Error("Workspace identity missing");return identity;}
