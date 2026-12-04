"use client";
import { useMemo, useState } from "react";
import { ShieldCheck, AlertCircle, Search, ChevronRight, ChevronDown, Zap } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field } from "@/components/ui/Field";
import { catalog, solutions } from "../data/mockRules";
import { SodRule, SodType, SodOutcome } from "../types";
import { Badge } from "@/components/ui/Badge";

function groupByResource(permissions: string[], query: string) {
  const q = query.trim().toLowerCase();
  const filtered = q ? permissions.filter((p) => p.toLowerCase().includes(q)) : permissions;
  const groups: Record<string, string[]> = {};
  for (const perm of filtered) {
    const resource = perm.includes(":") ? perm.split(":")[0] : perm.split(".")[0];
    if (!groups[resource]) groups[resource] = [];
    groups[resource].push(perm);
  }
  return Object.entries(groups);
}

function PermissionSetCard({
  title,
  selected,
  otherSelected,
  groups,
  search,
  onSearch,
  onToggle,
  onToggleGroup,
}: {
  title: string;
  selected: string[];
  otherSelected: string[];
  groups: [string, string[]][];
  search: string;
  onSearch: (v: string) => void;
  onToggle: (perm: string) => void;
  onToggleGroup: (perms: string[]) => void;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const isSearching = search.trim().length > 0;

  return (
    <div className="permission-set">
      <div className="set-heading">
        <strong>
          {title} <em>*</em>
        </strong>
        <Badge>{selected.length} selected</Badge>
      </div>
      <div className="perm-search-box">
        <Search size={14} />
        <input
          placeholder="Search permissions..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      <div className="permission-groups">
        {groups.map(([resource, perms]) => {
          const isOpen = isSearching || Boolean(expanded[resource]);
          const available = perms.filter((p) => !otherSelected.includes(p));
          const checkedCount = available.filter((p) => selected.includes(p)).length;
          const allChecked = available.length > 0 && checkedCount === available.length;
          const someChecked = checkedCount > 0 && checkedCount < available.length;

          return (
            <div key={resource} className="perm-accordion">
              <div className="perm-accordion-head">
                <button
                  type="button"
                  className="perm-expand-btn"
                  onClick={() =>
                    setExpanded((prev) => ({ ...prev, [resource]: !prev[resource] }))
                  }
                  aria-label={`Toggle ${resource}`}
                >
                  {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
                <input
                  type="checkbox"
                  checked={allChecked}
                  ref={(el) => {
                    if (el) el.indeterminate = someChecked;
                  }}
                  disabled={available.length === 0}
                  onChange={() => onToggleGroup(available)}
                />
                <button
                  type="button"
                  className="perm-group-label"
                  onClick={() =>
                    setExpanded((prev) => ({ ...prev, [resource]: !prev[resource] }))
                  }
                >
                  <span>{resource.toUpperCase()}</span>
                  <small>({perms.length})</small>
                </button>
              </div>
              {isOpen && (
                <div className="perm-accordion-body">
                  {perms.map((p) => (
                    <label key={p} className="permission-option">
                      <input
                        type="checkbox"
                        checked={selected.includes(p)}
                        disabled={otherSelected.includes(p)}
                        onChange={() => onToggle(p)}
                      />
                      <code title={p}>{p}</code>
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {!groups.length && <div className="perm-empty">No matching permissions</div>}
      </div>
    </div>
  );
}

export function SodRuleFormModal({
  rule,
  onClose,
  onSave,
}: {
  rule: SodRule | null;
  onClose: () => void;
  onSave: (v: {
    ruleId: string;
    clientId: string | null;
    solution: string;
    type: SodType;
    permissionsA: string[];
    permissionsB: string[];
    sameScopeOnly: boolean;
    outcome: SodOutcome;
    status: "ACTIVE" | "INACTIVE";
  }) => string;
}) {
  const [clientScope, setClientScope] = useState(rule ? rule.clientId !== null : true);
  const [solution, setSolution] = useState(rule?.solution || solutions[0] || "platform");
  const [type, setType] = useState<SodType>(rule?.type || "ASSIGNMENT");
  const [a, setA] = useState<string[]>(rule?.permissionsA || []);
  const [b, setB] = useState<string[]>(rule?.permissionsB || []);
  const [searchA, setSearchA] = useState("");
  const [searchB, setSearchB] = useState("");
  const [same, setSame] = useState(rule?.sameScopeOnly || false);
  const [outcome, setOutcome] = useState<SodOutcome>(rule?.outcome || "PREVENT");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">(rule?.status || "ACTIVE");
  const [error, setError] = useState("");

  const options = catalog[solution] || [];
  const groupsA = useMemo(() => groupByResource(options, searchA), [options, searchA]);
  const groupsB = useMemo(() => groupByResource(options, searchB), [options, searchB]);

  const toggle = (set: (v: string[]) => void, current: string[], value: string) =>
    set(current.includes(value) ? current.filter((x) => x !== value) : [...current, value]);

  const toggleGroup = (set: (v: string[]) => void, current: string[], perms: string[]) => {
    const allSelected = perms.every((p) => current.includes(p));
    if (allSelected) {
      set(current.filter((p) => !perms.includes(p)));
    } else {
      const merged = new Set([...current, ...perms]);
      set(Array.from(merged));
    }
  };

  const disjointValid = !a.some((p) => b.includes(p));
  const isFormValid =
    Boolean(solution) &&
    Boolean(type) &&
    a.length > 0 &&
    b.length > 0 &&
    disjointValid;

  return (
    <Modal
      title={rule ? "Edit SoD Rule" : "Create SoD Rule"}
      subtitle={
        rule
          ? "Update conflicting permission sets and enforcement behavior."
          : "Define conflicting permission sets to prevent toxic access combinations."
      }
      icon={<ShieldCheck size={21} />}
      onClose={onClose}
      onSubmit={() =>
        setError(
          onSave({
            ruleId: rule?.ruleId || "",
            clientId: clientScope ? "client_001" : null,
            solution,
            type,
            permissionsA: a,
            permissionsB: b,
            sameScopeOnly: type === "RUNTIME" ? false : same,
            outcome,
            status: rule ? status : "ACTIVE",
          })
        )
      }
      submitLabel={rule ? "Save Changes" : "Create SoD Rule"}
      submitDisabled={!isFormValid}
      width="740px"
    >
      {!rule ? (
        <>
          <div className="sod-section-head">
            <span className="section-accent" />
            <h4>Rule Details</h4>
          </div>
          <div className="sod-details-grid">
            <Field label="Rule Scope" required>
              <select
                className="input"
                value={clientScope ? "CLIENT" : "GLOBAL"}
                onChange={(e) => setClientScope(e.target.value === "CLIENT")}
              >
                <option value="CLIENT">Client Rule</option>
                <option value="GLOBAL">Global Rule</option>
              </select>
            </Field>
            <Field label="Solution" required>
              <select
                className="input"
                value={solution}
                onChange={(e) => {
                  setSolution(e.target.value);
                  setA([]);
                  setB([]);
                  setSearchA("");
                  setSearchB("");
                }}
              >
                {solutions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Rule Type" required>
              <select
                className="input"
                value={type}
                onChange={(e) => {
                  const nextType = e.target.value as SodType;
                  setType(nextType);
                  if (nextType === "RUNTIME") setSame(false);
                }}
              >
                <option value="ASSIGNMENT">ASSIGNMENT</option>
                <option value="RUNTIME">RUNTIME</option>
              </select>
            </Field>
          </div>
        </>
      ) : (
        <div className="locked-summary">
          <span>
            <b>{rule.ruleId}</b> · {rule.solution} · {rule.type}
          </span>
          <Badge tone={rule.clientId === null ? "blue" : "teal"}>
            {rule.clientId === null ? "GLOBAL" : "CLIENT"}
          </Badge>
        </div>
      )}

      <div className="sod-section-divider" />

      <div className="sod-section-head">
        <span className="section-accent" />
        <div>
          <h4>Conflicting Permission Sets</h4>
          <p className="sod-section-sub">
            Select two disjoint permission sets that must not be held together.
          </p>
        </div>
      </div>

      <div className="permission-sets">
        <PermissionSetCard
          title="Permission Set A"
          selected={a}
          otherSelected={b}
          groups={groupsA}
          search={searchA}
          onSearch={setSearchA}
          onToggle={(p) => toggle(setA, a, p)}
          onToggleGroup={(perms) => toggleGroup(setA, a, perms)}
        />

        <div className="set-connector-pill" aria-hidden="true">
          <Zap size={14} />
        </div>

        <PermissionSetCard
          title="Permission Set B"
          selected={b}
          otherSelected={a}
          groups={groupsB}
          search={searchB}
          onSearch={setSearchB}
          onToggle={(p) => toggle(setB, b, p)}
          onToggleGroup={(perms) => toggleGroup(setB, b, perms)}
        />
      </div>

      <div className="sod-section-divider" />

      <div className="sod-section-head">
        <span className="section-accent" />
        <h4>Rule Configuration</h4>
      </div>

      <div className="form-grid sod-config-grid">
        {type === "ASSIGNMENT" ? (
          <div className="field">
            <span className="field-label">Same Scope Only</span>
            <label className="pill-switch-row">
              <span className="pill-switch">
                <input
                  type="checkbox"
                  checked={same}
                  onChange={(e) => setSame(e.target.checked)}
                />
                <span className="pill-slider" />
              </span>
              <small className="field-hint">
                Apply conflict only when both permissions share the same scope.
              </small>
            </label>
          </div>
        ) : (
          <div className="field">
            <span className="field-label">Same Scope Only</span>
            <span className="field-hint">Not applicable for RUNTIME rules.</span>
          </div>
        )}

        <Field label="Outcome" required>
          <div className="outcome-select-wrap">
            <ShieldCheck size={15} className="outcome-icon" />
            <select
              className="input outcome-select"
              value={outcome}
              onChange={(e) => setOutcome(e.target.value as SodOutcome)}
            >
              <option value="PREVENT">PREVENT</option>
              <option value="WARN">WARN</option>
              <option value="REQUIRE_APPROVAL">REQUIRE_APPROVAL</option>
            </select>
          </div>
        </Field>

        {rule && (
          <Field label="Status">
            <select
              className="input"
              value={status}
              onChange={(e) => setStatus(e.target.value as "ACTIVE" | "INACTIVE")}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </Field>
        )}
      </div>

      {error && (
        <div className="notice notice-danger">
          <AlertCircle size={16} />
          {error}
        </div>
      )}
    </Modal>
  );
}
