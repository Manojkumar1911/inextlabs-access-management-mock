export type SodType="ASSIGNMENT"|"RUNTIME";
export type SodOutcome="PREVENT"|"WARN"|"REQUIRE_APPROVAL";
export type SodRule={ruleId:string;clientId:string|null;solution:string;type:SodType;permissionsA:string[];permissionsB:string[];sameScopeOnly:boolean;outcome:SodOutcome;status:"ACTIVE"|"INACTIVE"};
