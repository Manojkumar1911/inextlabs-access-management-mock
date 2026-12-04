"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Copy,
  Edit2,
  Trash2,
  UserPlus,
  Search,
  ShieldCheck,
  ArrowUpRight,
  Users,
  Check,
} from "lucide-react";
import { useTeams } from "../hooks/useTeams";
import { TeamFormModal } from "./TeamFormModal";
import { AddMembersModal } from "./AddMembersModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDate, initials } from "@/lib/format";

export function TeamDetailsPage({ teamId }: { teamId: string }) {
  const router = useRouter();
  const s = useTeams();
  const team = s.teams.find((t) => t.teamId === teamId);
  const [tab, setTab] = useState<"overview" | "members" | "roles">("members");
  const [memberQuery, setMemberQuery] = useState("");
  const [confirmUser, setConfirmUser] = useState<string | null>(null);
  const [modal, setModal] = useState<"edit" | "delete" | "addMembers" | null>(null);
  const [copied, setCopied] = useState(false);

  if (!team) {
    return (
      <div className="page-wrap">
        <Link href="/platform/access-management/teams" className="detail-breadcrumb">
          <ArrowLeft size={15} /> All Teams
        </Link>
        <div className="table-card" style={{ padding: 48, textAlign: "center" }}>
          <h2 style={{ margin: "0 0 8px" }}>Team not found</h2>
          <p style={{ color: "var(--muted)", margin: "0 0 18px" }}>
            The team <code>{teamId}</code> does not exist or was deleted.
          </p>
          <Button onClick={() => router.push("/platform/access-management/teams")}>
            Back to Teams
          </Button>
        </div>
      </div>
    );
  }

  const members = s.members[team.teamId] || [];
  const filteredMembers = memberQuery.trim()
    ? members.filter(
        (m) =>
          m.name.toLowerCase().includes(memberQuery.toLowerCase()) ||
          m.email.toLowerCase().includes(memberQuery.toLowerCase())
      )
    : members;
  const roles = s.getTeamRoles(team.teamId);
  const tone = team.source === "MANUAL" ? "blue" : team.source === "SCIM" ? "purple" : "teal";

  function copyId() {
    navigator.clipboard?.writeText(team!.teamId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="page-wrap">
      <div className="detail-breadcrumb-bar">
        <Link href="/platform/access-management/teams" className="detail-breadcrumb">
          <ArrowLeft size={15} /> All Teams
        </Link>
        <span className="breadcrumb-sep">/</span>
        <span className="mono breadcrumb-id">{team.teamId}</span>
      </div>

      <section className="detail-hero">
        <div className="detail-hero-left">
          <div className="detail-avatar">{initials(team.name)}</div>
          <div>
            <div className="detail-title-row">
              <h1>{team.name}</h1>
              <Badge tone={tone}>{team.source}</Badge>
              {team.externalId && <Badge tone="neutral">Directory Linked</Badge>}
            </div>
            <p className="detail-subtitle">
              Group client users for shared role assignments · {team.memberCount} members · Updated{" "}
              {formatDate(team.updatedAt)}
            </p>
          </div>
        </div>
        <div className="detail-hero-actions">
          <Button variant="secondary" onClick={copyId}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "Copied" : "Copy ID"}
          </Button>
          <Button variant="secondary" onClick={() => setModal("delete")}>
            <Trash2 size={15} /> Delete
          </Button>
          <Button onClick={() => setModal("edit")}>
            <Edit2 size={15} /> Edit
          </Button>
        </div>
      </section>

      <div className="detail-tabs-card">
        <div className="tabs detail-tabs">
          <button
            className={tab === "overview" ? "tab active-tab" : "tab"}
            onClick={() => setTab("overview")}
          >
            Overview
          </button>
          <button
            className={tab === "members" ? "tab active-tab" : "tab"}
            onClick={() => setTab("members")}
          >
            Members <span>{members.length}</span>
          </button>
          <button
            className={tab === "roles" ? "tab active-tab" : "tab"}
            onClick={() => setTab("roles")}
          >
            Assigned Roles <span>{roles.length}</span>
          </button>
        </div>
      </div>

      {tab === "overview" && (
        <div className="detail-cards">
          <div className="detail-card">
            <div className="detail-card-head">
              <div>
                <h3>Identity &amp; Source</h3>
                <p>Core team metadata and directory synchronization source.</p>
              </div>
              <button className="text-link-btn" onClick={() => setModal("edit")}>
                Edit
              </button>
            </div>
            <dl className="detail-kv">
              <div>
                <dt>Team Name</dt>
                <dd>{team.name}</dd>
              </div>
              <div>
                <dt>Team ID</dt>
                <dd>
                  <code className="id-pill">{team.teamId}</code>
                </dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>
                  <Badge tone={tone}>{team.source}</Badge>
                </dd>
              </div>
              <div>
                <dt>External ID</dt>
                <dd>{team.externalId ? <code>{team.externalId}</code> : "—"}</dd>
              </div>
              <div>
                <dt>Last Updated</dt>
                <dd>{formatDate(team.updatedAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="detail-card">
            <div className="detail-card-head">
              <div>
                <h3>Membership &amp; Access</h3>
                <p>Summary of users and roles linked to this team.</p>
              </div>
              <button className="text-link-btn" onClick={() => setTab("members")}>
                Manage
              </button>
            </div>
            <dl className="detail-kv">
              <div>
                <dt>Total Members</dt>
                <dd>{team.memberCount} members</dd>
              </div>
              <div>
                <dt>Assigned Roles</dt>
                <dd>{roles.length} active roles</dd>
              </div>
              <div>
                <dt>Directory Status</dt>
                <dd>{team.externalId ? "Synchronized" : "Managed manually in portal"}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {tab === "members" && (
        <div className="detail-card">
          <div className="section-heading">
            <div>
              <h3>Team Members</h3>
              <p>Add or remove client users from this team.</p>
            </div>
          </div>

          <div className="add-member">
            <div className="search-wrap" style={{ flex: 1, width: "auto" }}>
              <Search size={16} />
              <input
                placeholder="Search team members by name or email..."
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
              />
            </div>
            <Button onClick={() => setModal("addMembers")}>
              <UserPlus size={16} /> Add Members
            </Button>
          </div>

          {filteredMembers.length > 0 ? (
            <div className="member-list">
              {filteredMembers.map((m) => (
                <div className="member-row" key={m.userId}>
                  <div className="person-avatar">{initials(m.name)}</div>
                  <div className="person-info">
                    <strong>{m.name}</strong>
                    <span>{m.email}</span>
                  </div>
                  <Badge tone={m.source === "MANUAL" ? "blue" : m.source === "SCIM" ? "purple" : "teal"}>
                    {m.source}
                  </Badge>
                  <div className="member-date">{formatDate(m.joinedAt)}</div>
                  <button
                    className="icon-btn danger-icon"
                    title="Remove member"
                    onClick={() => setConfirmUser(m.userId)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-inline">
              <Users size={20} style={{ marginBottom: 6, opacity: 0.6 }} />
              <div>
                {members.length === 0
                  ? "No members in this team yet. Click Add Members to add users."
                  : "No team members match your search."}
              </div>
            </div>
          )}

          {confirmUser && (
            <div className="inline-confirm">
              <span>Remove this member from the team?</span>
              <Button variant="secondary" onClick={() => setConfirmUser(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  s.removeMember(team.teamId, confirmUser);
                  setConfirmUser(null);
                }}
              >
                Remove
              </Button>
            </div>
          )}
        </div>
      )}

      {tab === "roles" && (
        <div className="detail-card">
          <div className="section-heading">
            <div>
              <h3>Assigned Roles</h3>
              <p>Roles currently granted to this team.</p>
            </div>
            <a className="text-link" href="/platform/access-management/role-assignments">
              Role Assignments <ArrowUpRight size={14} />
            </a>
          </div>
          {roles.map((r) => (
            <div className="role-row" key={r.roleId}>
              <div className="role-icon">
                <ShieldCheck size={18} />
              </div>
              <div className="person-info">
                <strong>{r.roleName}</strong>
                <span>
                  {r.solution} · {r.scope} scope
                </span>
              </div>
              <Badge tone="success">{r.status}</Badge>
            </div>
          ))}
          {!roles.length && <div className="empty-inline">No roles assigned to this team.</div>}
        </div>
      )}

      {modal === "addMembers" && (
        <AddMembersModal
          teamName={team.name}
          existingMembers={members}
          availableUsers={s.availableUsers}
          onClose={() => setModal(null)}
          onAddBulk={(userIds) => s.addMembers(team.teamId, userIds)}
        />
      )}

      {modal === "edit" && (
        <TeamFormModal
          team={team}
          onClose={() => setModal(null)}
          onSave={(data) => {
            const err = s.saveTeam(data, team.teamId);
            if (!err) setModal(null);
            return err;
          }}
        />
      )}

      {modal === "delete" && (
        <ConfirmDialog
          title="Delete Team"
          message={`Delete “${team.name}”? This action is blocked if the team has active role assignments. Revoke active role assignments for this team before deleting.`}
          onCancel={() => setModal(null)}
          onConfirm={() => {
            s.removeTeam(team.teamId);
            router.push("/platform/access-management/teams");
          }}
        />
      )}
    </div>
  );
}
