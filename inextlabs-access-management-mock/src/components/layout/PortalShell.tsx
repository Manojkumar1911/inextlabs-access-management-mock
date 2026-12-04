"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Network, Users, Handshake, Cpu, Database, ShieldCheck, KeyRound, UsersRound, UserRoundCheck, BookOpen, Bot, BrainCircuit, MessageSquareText, FileText, Settings, Bell, Moon, ChevronDown, ChevronRight, Compass, ChartNoAxesColumn } from "lucide-react";

const nav = [
  { label: "Dashboard", icon: LayoutDashboard, href: "#" },
  { label: "Platform", icon: Network, children: [
    ["Client Account", Users], ["Client Teams", UsersRound], ["Partners", Handshake],
    ["AI Resource Catalog", Cpu], ["Infra Resources", Database],
    ["Access Management", ShieldCheck, [
      ["Permissions", KeyRound, "#"], ["Roles", UsersRound, "#"],
      ["Role Assignments", UserRoundCheck, "#"],
      ["Teams", Users, "/platform/access-management/teams"],
      ["SoD Rules", ShieldCheck, "/platform/access-management/sod-rules"]
    ]],
    ["Knowledge Base", BookOpen], ["Bots", Bot], ["AI Workspace", BrainCircuit]
  ]},
  { label: "Engage AI", icon: MessageSquareText },
  { label: "Docs AI", icon: FileText },
  { label: "Insights AI", icon: ChartNoAxesColumn }
] as const;

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <div className="portal">
    <header className="topbar">
      <div className="brand"><span className="brand-mark">◉</span><strong>iNextLabs</strong></div>
      <div className="topbar-divider" />
      <strong className="portal-name">Management Portal</strong>
      <div className="top-actions"><Compass/><Moon/><Bell/><Settings/><div className="profile"><span className="avatar">MS</span><span><b>Manoj Kumar S</b><small>Admin</small></span><ChevronDown size={15}/></div></div>
    </header>
    <aside className="sidebar">
      {nav.map((item:any) => {
        const isPlatform = item.label === "Platform";
        const parentActive = isPlatform && pathname.startsWith("/platform");
        return <div key={item.label}>
          <div className={`nav-parent ${isPlatform ? "nav-open" : ""} ${parentActive ? "parent-active" : ""}`}><item.icon size={19}/><span>{item.label}</span><ChevronRight size={15} className="nav-chevron"/></div>
          {item.children && <div className="nav-children">{item.children.map((child:any) => {
            const [label, Icon, third] = child;
            const nested = Array.isArray(third) ? third : null;
            if (nested) return <div key={label}>
              <div className="nav-parent nested-parent nav-open"><Icon size={18}/><span>{label}</span><ChevronDown size={14} className="nav-chevron"/></div>
              <div className="nav-children inner">{nested.map((entry:any) => {
                const [name, Ico, url] = entry;
                const active = url !== "#" && (pathname === url || pathname.startsWith(url + "/"));
                return <Link key={name} href={url} onClick={e => { if (url === "#") e.preventDefault(); }} className={`nav-link ${active ? "active" : ""}`}><Ico size={17}/><span>{name}</span></Link>;
              })}</div>
            </div>;
            return <div key={label} className="nav-link"><Icon size={17}/><span>{label}</span></div>;
          })}</div>}
        </div>;
      })}
    </aside>
    <main className="main-content">{children}</main>
  </div>;
}
