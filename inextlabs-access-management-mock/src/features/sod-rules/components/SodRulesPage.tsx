"use client";
import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Search,
  Filter,
  SlidersHorizontal,
  X,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Globe2,
  Building2,
  ArrowLeftRight,
} from "lucide-react";
import { useSodRules } from "../hooks/useSodRules";
import { SodRuleFormModal } from "./SodRuleFormModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { solutions } from "../data/mockRules";

export function SodRulesPage() {
  const s = useSodRules();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!filtersOpen) return;
    function onDocClick(e: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFiltersOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setFiltersOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [filtersOpen]);

  const togglePill = (list: string[], setList: (v: string[]) => void, value: string) => {
    setList(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const activeFilterCount =
    s.solution.length + s.type.length + s.status.length + s.scope.length;

  const tone = (v: string) =>
    v === "PREVENT"
      ? "danger"
      : v === "WARN"
      ? "warning"
      : v === "REQUIRE_APPROVAL"
      ? "info"
      : v === "ACTIVE"
      ? "success"
      : "neutral";

  return (
    <div className="page-wrap">
      <nav className="page-breadcrumb" aria-label="Breadcrumb">
        <span>Home</span>
        <ChevronRight size={13} />
        <span>Platform</span>
        <ChevronRight size={13} />
        <span>Access Management</span>
        <ChevronRight size={13} />
        <strong>SoD Rules</strong>
      </nav>
      <div className="page-heading">
        <div>
          <div className="page-icon">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h1>Separation of Duties (SoD) Rules</h1>
            <p>
              Define conflicting permission sets to prevent toxic combinations during role assignment or runtime.
            </p>
          </div>
        </div>
        <Button
          onClick={() => {
            s.setSelected(null);
            s.setModal("create");
          }}
        >
          <Plus size={17} /> Create SoD Rule
        </Button>
      </div>

      <div className="toolbar sod-toolbar">
        <div className="search-wrap">
          <Search size={17} />
          <input
            placeholder="Search rule ID or permission key..."
            value={s.query}
            onChange={(e) => s.setQuery(e.target.value)}
          />
        </div>

        <div className="filter-popover-anchor" ref={filterRef}>
          <button
            type="button"
            className={`filters-trigger ${filtersOpen || activeFilterCount > 0 ? "active" : ""}`}
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <Filter size={15} />
            <span>Filters</span>
            {activeFilterCount > 0 && <span className="filter-count-dot">{activeFilterCount}</span>}
          </button>

          {filtersOpen && (
            <div className="filter-popover">
              <div className="filter-popover-head">
                <div className="filter-popover-title">
                  <SlidersHorizontal size={15} className="filter-head-icon" />
                  <span>Filters</span>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Close filters"
                  onClick={() => setFiltersOpen(false)}
                >
                  <X size={15} />
                </button>
              </div>

              <div className="filter-popover-body">
                <div className="filter-row">
                  <span className="filter-row-label">Solution</span>
                  <div className="filter-pills">
                    {solutions.map((sol) => (
                      <button
                        key={sol}
                        type="button"
                        className={`filter-pill ${s.solution.includes(sol) ? "selected" : ""}`}
                        onClick={() => togglePill(s.solution, s.setSolution, sol)}
                      >
                        {sol}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="filter-row">
                  <span className="filter-row-label">Type</span>
                  <div className="filter-pills">
                    {["ASSIGNMENT", "RUNTIME"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`filter-pill ${s.type.includes(t) ? "selected" : ""}`}
                        onClick={() => togglePill(s.type, s.setType, t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="filter-row">
                  <span className="filter-row-label">Status</span>
                  <div className="filter-pills">
                    {["ACTIVE", "INACTIVE"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={`filter-pill ${s.status.includes(st) ? "selected" : ""}`}
                        onClick={() => togglePill(s.status, s.setStatus, st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="filter-row">
                  <span className="filter-row-label">Scope</span>
                  <div className="filter-pills">
                    {["Global", "Client"].map((sc) => (
                      <button
                        key={sc}
                        type="button"
                        className={`filter-pill ${s.scope.includes(sc) ? "selected" : ""}`}
                        onClick={() => togglePill(s.scope, s.setScope, sc)}
                      >
                        {sc}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="filter-popover-footer">
                <button
                  type="button"
                  className="btn btn-secondary filter-clear-btn"
                  onClick={s.clearFilters}
                  disabled={activeFilterCount === 0}
                >
                  Clear Filters
                </button>
                <Button onClick={() => setFiltersOpen(false)}>
                  Show {s.filtered.length} results
                </Button>
              </div>
            </div>
          )}
        </div>

        <span className="result-count">{s.filtered.length} rules</span>
      </div>

      <div className="table-card sod-table-card">
        <div className="table-scroll">
          <table className="sod-table">
            <thead>
              <tr>
                <th>Rule ID</th>
                <th>Scope</th>
                <th>Solution</th>
                <th>Type</th>
                <th>Conflicting Sets</th>
                <th>Same Scope</th>
                <th>Outcome</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {s.filtered.map((r) => (
                <tr key={r.ruleId}>
                  <td>
                    <code className="mono">{r.ruleId}</code>
                  </td>
                  <td>
                    <Badge tone={r.clientId === null ? "blue" : "teal"}>
                      {r.clientId === null ? (
                        <>
                          <Globe2 size={12} /> Global
                        </>
                      ) : (
                        <>
                          <Building2 size={12} /> Client
                        </>
                      )}
                    </Badge>
                  </td>
                  <td>
                    <span className="solution-tag">{r.solution}</span>
                  </td>
                  <td>
                    <Badge tone={r.type === "ASSIGNMENT" ? "purple" : "info"}>{r.type}</Badge>
                  </td>
                  <td>
                    <div className="conflict-sets">
                      <div className="chip-group">
                        {r.permissionsA.map((p) => (
                          <code key={p}>{p}</code>
                        ))}
                      </div>
                      <ArrowLeftRight size={14} />
                      <div className="chip-group chip-group-b">
                        {r.permissionsB.map((p) => (
                          <code key={p} className="set-b-chip">
                            {p}
                          </code>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td>
                    {r.type === "RUNTIME" ? (
                      <span className="muted-cell">—</span>
                    ) : r.sameScopeOnly ? (
                      <Badge tone="success">Yes</Badge>
                    ) : (
                      <span className="muted-cell">No</span>
                    )}
                  </td>
                  <td>
                    <Badge tone={tone(r.outcome)}>{r.outcome}</Badge>
                  </td>
                  <td>
                    <Badge tone={tone(r.status)}>{r.status}</Badge>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button
                        className="action-btn"
                        title="Edit"
                        onClick={() => {
                          s.setSelected(r);
                          s.setModal("edit");
                        }}
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        className="action-btn danger-icon"
                        title="Disable rule"
                        disabled={r.status === "INACTIVE"}
                        onClick={() => {
                          s.setSelected(r);
                          s.setModal("disable");
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!s.filtered.length && (
          <EmptyState
            icon={<ShieldCheck size={22} />}
            title="No SoD rules found"
            description="Try adjusting the filters or create a new Separation of Duties rule."
          />
        )}
        <div className="table-footer">
          <span>Showing {s.filtered.length} rules</span>
          <div className="pagination">
            <button disabled>
              <ChevronLeft size={17} />
            </button>
            <span>1</span>
            <button disabled>
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {s.modal === "create" && (
        <SodRuleFormModal rule={null} onClose={() => s.setModal(null)} onSave={s.save} />
      )}
      {s.modal === "edit" && (
        <SodRuleFormModal rule={s.selected} onClose={() => s.setModal(null)} onSave={s.save} />
      )}
      {s.modal === "disable" && s.selected && (
        <ConfirmDialog
          title="Disable SoD Rule"
          message={`Disable ${s.selected.ruleId}? The rule will be marked INACTIVE. Audit history will be preserved.`}
          confirmLabel="Disable Rule"
          onCancel={() => s.setModal(null)}
          onConfirm={s.disable}
        />
      )}
    </div>
  );
}
