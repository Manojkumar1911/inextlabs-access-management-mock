"use client";
import { useMemo, useState } from "react";
import { initialRules } from "../data/mockRules";
import { SodRule, SodType, SodOutcome } from "../types";

const RULE_ID_REGEX = /^[A-Za-z0-9_.:-]{1,100}$/;

function generateUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function useSodRules() {
  const [rules, setRules] = useState<SodRule[]>(initialRules);
  const [solution, setSolution] = useState<string[]>([]);
  const [type, setType] = useState<string[]>([]);
  const [status, setStatus] = useState<string[]>([]);
  const [scope, setScope] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<"create" | "edit" | "disable" | null>(null);
  const [selected, setSelected] = useState<SodRule | null>(null);

  const filtered = useMemo(
    () =>
      rules.filter(
        (r) =>
          (solution.length === 0 || solution.includes(r.solution)) &&
          (type.length === 0 || type.includes(r.type)) &&
          (status.length === 0 || status.includes(r.status)) &&
          (scope.length === 0 ||
            (scope.includes("Global") && r.clientId === null) ||
            (scope.includes("Client") && r.clientId !== null)) &&
          `${r.ruleId} ${r.permissionsA.join(" ")} ${r.permissionsB.join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase())
      ),
    [rules, solution, type, status, scope, query]
  );

  function clearFilters() {
    setSolution([]);
    setType([]);
    setStatus([]);
    setScope([]);
  }

  function save(v: {
    ruleId: string;
    clientId: string | null;
    solution: string;
    type: SodType;
    permissionsA: string[];
    permissionsB: string[];
    sameScopeOnly: boolean;
    outcome: SodOutcome;
    status: "ACTIVE" | "INACTIVE";
  }) {
    if (!v.solution || !v.permissionsA.length || !v.permissionsB.length) {
      return "Select a solution and at least one permission in both sets.";
    }
    if (v.permissionsA.some((p) => v.permissionsB.includes(p))) {
      return "Permission Sets A and B must be disjoint.";
    }
    const rawId = v.ruleId.trim();
    if (rawId && !RULE_ID_REGEX.test(rawId)) {
      return "Rule ID must be 1–100 characters using letters, numbers, _, ., :, or -.";
    }
    const id = rawId || generateUuid();
    if (rules.some((r) => r.ruleId === id && r.ruleId !== selected?.ruleId)) {
      return "A rule with this ID already exists.";
    }

    const item: SodRule = {
      ...v,
      ruleId: id,
      sameScopeOnly: v.type === "RUNTIME" ? false : v.sameScopeOnly,
      status: modal === "edit" ? v.status : "ACTIVE",
    };

    if (modal === "edit" && selected) {
      setRules((p) => p.map((r) => (r.ruleId === selected.ruleId ? item : r)));
    } else {
      setRules((p) => [item, ...p]);
    }
    setModal(null);
    return "";
  }

  function disable() {
    if (selected) {
      setRules((p) =>
        p.map((r) => (r.ruleId === selected.ruleId ? { ...r, status: "INACTIVE" } : r))
      );
    }
    setModal(null);
  }

  return {
    rules,
    filtered,
    solution,
    setSolution,
    type,
    setType,
    status,
    setStatus,
    scope,
    setScope,
    clearFilters,
    query,
    setQuery,
    modal,
    setModal,
    selected,
    setSelected,
    save,
    disable,
  };
}
