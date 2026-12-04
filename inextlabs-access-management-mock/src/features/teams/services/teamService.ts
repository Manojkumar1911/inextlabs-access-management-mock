import { initialTeams, initialMembers } from "../data/mockTeams";
export const teamService = {
 async list(){ return [...initialTeams]; },
 async members(teamId:string){ return [...(initialMembers[teamId]||[])]; }
};
// Replace these mock methods with fetch wrappers for /api/v1/teams and /members.
