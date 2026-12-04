"use client";
import { useMemo, useState } from "react";
import { UserPlus, Search, AlertTriangle, Users } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { initials } from "@/lib/format";
import { TeamMember } from "../types";

type DirectoryUser = {
  userId: string;
  name: string;
  email: string;
  status: string;
};

export function AddMembersModal({
  teamName,
  existingMembers,
  availableUsers,
  onClose,
  onAddBulk,
}: {
  teamName: string;
  existingMembers: TeamMember[];
  availableUsers: DirectoryUser[];
  onClose: () => void;
  onAddBulk: (userIds: string[]) => string;
}) {
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState("");

  const eligibleUsers = useMemo(
    () =>
      availableUsers.filter(
        (u) => !existingMembers.some((m) => m.userId === u.userId)
      ),
    [availableUsers, existingMembers]
  );

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return eligibleUsers;
    return eligibleUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [eligibleUsers, query]);

  const sodConflicts = useMemo(
    () =>
      selectedIds
        .filter((id) => id === "usr_1104")
        .map((id) => availableUsers.find((u) => u.userId === id))
        .filter((u): u is DirectoryUser => Boolean(u)),
    [selectedIds, availableUsers]
  );

  const toggleUser = (userId: string) => {
    setSubmitError("");
    setSelectedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  function handleSubmit() {
    if (sodConflicts.length > 0) {
      setSubmitError(
        `SoD conflict detected (SOD-FIN-002) for ${sodConflicts
          .map((u) => u.name)
          .join(", ")}. Deselect conflicting users to proceed.`
      );
      return;
    }
    const err = onAddBulk(selectedIds);
    if (err) {
      setSubmitError(err);
      return;
    }
    onClose();
  }

  return (
    <Modal
      title="Add Members"
      subtitle={`Select client users to add to ${teamName}.`}
      icon={<UserPlus size={21} />}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={
        selectedIds.length > 0
          ? `Add Members (${selectedIds.length})`
          : "Add Members"
      }
      submitDisabled={selectedIds.length === 0 || sodConflicts.length > 0}
      width="620px"
    >
      <div className="add-members-toolbar">
        <div className="search-wrap" style={{ width: "100%", flex: 1 }}>
          <Search size={16} />
          <input
            placeholder="Search directory by name or email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="add-members-meta">
          <Badge tone={selectedIds.length > 0 ? "blue" : "neutral"}>
            {selectedIds.length} selected
          </Badge>
          {selectedIds.length > 0 && (
            <button
              type="button"
              className="text-link-btn"
              onClick={() => {
                setSelectedIds([]);
                setSubmitError("");
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {sodConflicts.length > 0 && (
        <div className="notice notice-danger" style={{ marginTop: 0, marginBottom: 12 }}>
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>SoD Conflict Detected (SOD-FIN-002):</strong>{" "}
            {sodConflicts.map((u) => `${u.name} (${u.email})`).join(", ")} already holds a
            conflicting role and cannot be added to this team. Deselect to continue.
          </div>
        </div>
      )}

      {submitError && sodConflicts.length === 0 && (
        <div className="notice notice-warning" style={{ marginTop: 0, marginBottom: 12 }}>
          <AlertTriangle size={16} style={{ flexShrink: 0 }} />
          <span>{submitError}</span>
        </div>
      )}

      <div className="user-directory-list">
        {filteredUsers.map((u) => {
          const checked = selectedIds.includes(u.userId);
          return (
            <label
              key={u.userId}
              className={`user-directory-row ${checked ? "selected" : ""}`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleUser(u.userId)}
              />
              <div className="person-avatar">{initials(u.name)}</div>
              <div className="person-info">
                <strong>{u.name}</strong>
                <span>{u.email}</span>
              </div>
              <Badge tone={u.status === "ACTIVE" ? "success" : "warning"}>
                {u.status}
              </Badge>
            </label>
          );
        })}

        {filteredUsers.length === 0 && (
          <div className="empty-inline">
            <Users size={20} style={{ marginBottom: 6, opacity: 0.6 }} />
            <div>
              {eligibleUsers.length === 0
                ? "All available directory users are already members of this team."
                : "No users match your search."}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
