export type TeamSource = "MANUAL"|"SCIM"|"IDP_GROUP";
export type Team = { teamId:string; name:string; source:TeamSource; externalId:string|null; memberCount:number; updatedAt:string };
export type TeamMember = { userId:string; name:string; email:string; source:TeamSource; joinedAt:string; status:"ACTIVE"|"INVITED" };
export type TeamRole = { roleId:string; roleName:string; solution:string; status:string; scope:string };
