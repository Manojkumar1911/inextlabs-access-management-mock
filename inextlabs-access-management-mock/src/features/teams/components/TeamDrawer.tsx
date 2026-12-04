"use client";
import { useState } from "react";
import { X,Copy,Users,ShieldCheck,UserPlus,Trash2,AlertTriangle,ArrowUpRight,Search } from "lucide-react";
import { Team,TeamMember } from "../types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDate,initials } from "@/lib/format";
export function TeamDrawer({team,members,roles,availableUsers,tab,setTab,onClose,onAdd,onRemove}: {
 team:Team;members:TeamMember[];roles:any[];availableUsers:any[];tab:"members"|"roles";setTab:(v:"members"|"roles")=>void;onClose:()=>void;onAdd:(id:string)=>string;onRemove:(id:string)=>void;
}) {
 const [userId,setUserId]=useState("");const [error,setError]=useState("");const [confirm,setConfirm]=useState<string|null>(null);
 return <div className="drawer-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><aside className="drawer">
  <header className="drawer-header"><div><div className="eyebrow">TEAM DETAILS</div><h2>{team.name}</h2><div className="drawer-meta"><Badge tone={team.source==="MANUAL"?"blue":team.source==="SCIM"?"purple":"teal"}>{team.source}</Badge><code>{team.teamId}</code><button className="icon-btn tiny" title="Copy team ID" onClick={()=>navigator.clipboard?.writeText(team.teamId)}><Copy size={14}/></button></div></div><button className="icon-btn" onClick={onClose}><X/></button></header>
  <div className="drawer-stats"><div><strong>{team.memberCount}</strong><span>Members</span></div><div><strong>{roles.length}</strong><span>Assigned roles</span></div><div><strong>{team.externalId?"Linked":"Manual"}</strong><span>Directory</span></div></div>
  <div className="tabs"><button className={tab==="members"?"tab active-tab": "tab"} onClick={()=>setTab("members")}>Members <span>{members.length}</span></button><button className={tab==="roles"?"tab active-tab":"tab"} onClick={()=>setTab("roles")}>Assigned Roles <span>{roles.length}</span></button></div>
  {tab==="members"? <div className="drawer-content">
   <div className="section-heading"><div><h3>Team Members</h3><p>Add or remove users from this team</p></div></div>
   <div className="add-member"><select className="input" value={userId} onChange={e=>{setUserId(e.target.value);setError("");}}><option value="">Select an active or invited user</option>{availableUsers.filter(u=>!members.some(m=>m.userId===u.userId)).map(u=><option key={u.userId} value={u.userId}>{u.name} · {u.email} ({u.status})</option>)}</select><Button onClick={()=>{const e=onAdd(userId);setError(e);if(!e)setUserId("");}}><UserPlus size={16}/> Add Member</Button></div>
   {error&&<div className={`notice ${error.includes("SoD")?"notice-danger":"notice-warning"}`}><AlertTriangle size={16}/>{error}</div>}
   <div className="member-list">{members.map(m=><div className="member-row" key={m.userId}><div className="person-avatar">{initials(m.name)}</div><div className="person-info"><strong>{m.name}</strong><span>{m.email}</span></div><Badge tone={m.source==="MANUAL"?"blue":m.source==="SCIM"?"purple":"teal"}>{m.source}</Badge><div className="member-date">{formatDate(m.joinedAt)}</div><button className="icon-btn danger-icon" title="Remove member" onClick={()=>setConfirm(m.userId)}><Trash2 size={16}/></button></div>)}</div>
   {members.length===0&&<div className="empty-inline">No members in this team yet.</div>}
   {confirm&&<div className="inline-confirm"><span>Remove this member from the team?</span><Button variant="secondary" onClick={()=>setConfirm(null)}>Cancel</Button><Button variant="danger" onClick={()=>{onRemove(confirm);setConfirm(null)}}>Remove</Button></div>}
  </div>:<div className="drawer-content"><div className="section-heading"><div><h3>Assigned Roles</h3><p>Roles currently granted to this team</p></div><a className="text-link" href="/platform/access-management/role-assignments">Role Assignments <ArrowUpRight size={14}/></a></div>
   {roles.map(r=><div className="role-row" key={r.roleId}><div className="role-icon"><ShieldCheck size={18}/></div><div className="person-info"><strong>{r.roleName}</strong><span>{r.solution} · {r.scope} scope</span></div><Badge tone="success">{r.status}</Badge></div>)}
   {!roles.length&&<div className="empty-inline">No roles assigned to this team.</div>}
  </div>}
 </aside></div>;
}
