import { Team, TeamMember, TeamRole } from "../types";
export const initialTeams:Team[] = [
 {teamId:"team_fin_ops",name:"Finance Operations",source:"MANUAL",externalId:null,memberCount:12,updatedAt:"2026-12-02T10:20:00Z"},
 {teamId:"team_support_l2",name:"Support L2",source:"SCIM",externalId:"grp-entra-00A91F",memberCount:8,updatedAt:"2026-12-01T14:05:00Z"},
 {teamId:"team_recon",name:"Reconciliation Team",source:"IDP_GROUP",externalId:"idp-recon-ops",memberCount:6,updatedAt:"2026-11-28T08:40:00Z"},
 {teamId:"team_platform_admin",name:"Platform Administrators",source:"MANUAL",externalId:null,memberCount:4,updatedAt:"2026-11-25T11:30:00Z"},
 {teamId:"team_audit",name:"Internal Audit",source:"SCIM",externalId:"grp-audit-002",memberCount:5,updatedAt:"2026-11-21T09:10:00Z"}
];
export const initialMembers:Record<string,TeamMember[]> = {
 team_fin_ops:[
  {userId:"usr_1042",name:"Arun Kumar",email:"arun.kumar@client.com",source:"MANUAL",joinedAt:"2026-10-12T10:00:00Z",status:"ACTIVE"},
  {userId:"usr_1048",name:"Priya Nair",email:"priya.nair@client.com",source:"MANUAL",joinedAt:"2026-10-18T09:30:00Z",status:"ACTIVE"},
  {userId:"usr_1051",name:"Karthik S",email:"karthik.s@client.com",source:"SCIM",joinedAt:"2026-11-02T12:00:00Z",status:"ACTIVE"}
 ],
 team_support_l2:[
  {userId:"usr_1070",name:"Divya R",email:"divya.r@client.com",source:"SCIM",joinedAt:"2026-09-12T10:00:00Z",status:"ACTIVE"},
  {userId:"usr_1071",name:"Naveen P",email:"naveen.p@client.com",source:"SCIM",joinedAt:"2026-09-12T10:00:00Z",status:"ACTIVE"}
 ],
 team_recon:[
  {userId:"usr_1080",name:"Meera V",email:"meera.v@client.com",source:"IDP_GROUP",joinedAt:"2026-10-01T10:00:00Z",status:"ACTIVE"}
 ]
};
export const availableUsers = [
 {userId:"usr_1102",name:"Sanjay M",email:"sanjay.m@client.com",status:"ACTIVE"},
 {userId:"usr_1103",name:"Anitha R",email:"anitha.r@client.com",status:"INVITED"},
 {userId:"usr_1104",name:"Rahul D",email:"rahul.d@client.com",status:"ACTIVE"},
 {userId:"usr_1105",name:"Keerthana P",email:"keerthana.p@client.com",status:"ACTIVE"}
];
export const mockTeamRoles:Record<string,TeamRole[]> = {
 team_fin_ops:[
  {roleId:"role_finance_approver",roleName:"Finance Approver",solution:"Finance Suite",status:"ACTIVE",scope:"Client"},
  {roleId:"role_recon_viewer",roleName:"Reconciliation Viewer",solution:"Reconciliation",status:"ACTIVE",scope:"Client"}
 ],
 team_support_l2:[{roleId:"role_support_agent",roleName:"Support Agent L2",solution:"Service Desk",status:"ACTIVE",scope:"Client"}]
};
