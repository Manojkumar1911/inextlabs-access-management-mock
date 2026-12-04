"use client";
import { useRouter } from "next/navigation";
import { Plus, Search, Filter, Users, Copy, ChevronLeft, ChevronRight, Edit2, Trash2, ArrowUpDown } from "lucide-react";
import { useTeams } from "../hooks/useTeams";
import { TeamFormModal } from "./TeamFormModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/format";

export function TeamsPage() {
  const router = useRouter();
  const s = useTeams();

  return (
    <div className="page-wrap">
      <nav className="page-breadcrumb" aria-label="Breadcrumb">
        <span>Home</span>
        <ChevronRight size={13} />
        <span>Platform</span>
        <ChevronRight size={13} />
        <span>Access Management</span>
        <ChevronRight size={13} />
        <strong>Teams</strong>
      </nav>
      <div className="page-heading">
        <div>
          <div className="page-icon">
            <Users size={22} />
          </div>
          <div>
            <h1>Teams</h1>
            <p>Group client users into teams for shared role assignments.</p>
          </div>
        </div>
        <Button
          onClick={() => {
            s.setSelected(null);
            s.setModal("create");
          }}
        >
          <Plus size={17} /> Create Team
        </Button>
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <Search size={17} />
          <input
            placeholder="Search team name, ID, or external ID..."
            value={s.query}
            onChange={(e) => {
              s.setQuery(e.target.value);
              s.setPage(1);
            }}
          />
        </div>
        <div className="filter-wrap">
          <Filter size={16} />
          <select
            value={s.source}
            onChange={(e) => {
              s.setSource(e.target.value);
              s.setPage(1);
            }}
          >
            <option>All</option>
            <option>MANUAL</option>
            <option>SCIM</option>
            <option>IDP_GROUP</option>
          </select>
        </div>
        <span className="result-count">{s.filtered.length} teams</span>
      </div>

      <div className="table-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Team ID</th>
                <th>
                  Team Name <ArrowUpDown />
                </th>
                <th>Source</th>
                <th>External ID</th>
                <th>Members</th>
                <th>
                  Updated <ArrowUpDown />
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {s.pageRows.map((t) => (
                <tr
                  key={t.teamId}
                  className="clickable-row"
                  onClick={() => router.push(`/platform/access-management/teams/${t.teamId}`)}
                >
                  <td>
                    <span className="mono">{t.teamId}</span>
                    <button
                      className="copy-inline"
                      title="Copy team ID"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigator.clipboard?.writeText(t.teamId);
                      }}
                    >
                      <Copy size={13} />
                    </button>
                  </td>
                  <td>
                    <span className="table-link">{t.name}</span>
                  </td>
                  <td>
                    <Badge tone={t.source === "MANUAL" ? "blue" : t.source === "SCIM" ? "purple" : "teal"}>
                      {t.source}
                    </Badge>
                  </td>
                  <td>
                    <span className="muted-cell">{t.externalId || "—"}</span>
                  </td>
                  <td>
                    <span className="count-pill">{t.memberCount} members</span>
                  </td>
                  <td>{formatDate(t.updatedAt)}</td>
                  <td>
                    <div className="actions-cell" onClick={(e) => e.stopPropagation()}>
                      <button
                        title="Edit"
                        className="action-btn"
                        onClick={() => {
                          s.setSelected(t);
                          s.setModal("edit");
                        }}
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        title="Delete"
                        className="action-btn danger-icon"
                        onClick={() => {
                          s.setSelected(t);
                          s.setModal("delete");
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
        {!s.pageRows.length && (
          <EmptyState
            icon={<Users size={22} />}
            title="No teams found"
            description="Try changing your search or source filter, or create a new team."
          />
        )}
        <div className="table-footer">
          <span>
            Showing {s.filtered.length ? (s.page - 1) * 5 + 1 : 0}–
            {Math.min(s.page * 5, s.filtered.length)} of {s.filtered.length}
          </span>
          <div className="pagination">
            <button disabled={s.page === 1} onClick={() => s.setPage((p) => p - 1)}>
              <ChevronLeft size={17} />
            </button>
            <span>{s.page}</span>
            <button disabled={s.page * 5 >= s.filtered.length} onClick={() => s.setPage((p) => p + 1)}>
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {s.modal === "create" && (
        <TeamFormModal
          team={null}
          onClose={() => {
            s.setModal(null);
            s.setSelected(null);
          }}
          onSave={s.saveTeam}
        />
      )}
      {s.modal === "edit" && (
        <TeamFormModal
          team={s.selected}
          onClose={() => {
            s.setModal(null);
            s.setSelected(null);
          }}
          onSave={s.saveTeam}
        />
      )}
      {s.modal === "delete" && s.selected && (
        <ConfirmDialog
          title="Delete Team"
          message={`Delete “${s.selected.name}”? This action is blocked if the team has active role assignments. Revoke active role assignments for this team before deleting.`}
          onCancel={() => s.setModal(null)}
          onConfirm={() => s.removeTeam()}
        />
      )}
    </div>
  );
}
