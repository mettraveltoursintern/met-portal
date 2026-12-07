import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { requireWorkspace } from "@/lib/auth/server";
import { IdentityProvider } from "@/lib/auth/Identity";
import { logout,selectWorkspace } from "@/lib/auth/actions";
import styles from "@/components/shell/WorkspaceBar.module.css";

export default async function DashboardLayout({children}:{children:ReactNode}){
 const {member,organization,organizations,user}=await requireWorkspace();
 return <IdentityProvider identity={{name:member.display_name,email:user.email||member.email,organization:organization.name,organizationId:organization.id,accessLevel:member.access_level,userId:user.id}}><AppShell key={organization.id+user.id}><div className={styles.bar}><form action={selectWorkspace}><label>Workspace<select name="organization" defaultValue={organization.id}>{organizations.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label><button>Switch</button></form><span>{member.display_name} · {member.access_level}</span><form action={logout}><button>Sign out</button></form></div>{children}</AppShell></IdentityProvider>;
}
