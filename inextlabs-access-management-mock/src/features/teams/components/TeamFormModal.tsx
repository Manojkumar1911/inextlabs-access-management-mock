"use client";
import { useState } from "react";
import { Users, AlertCircle, UserPlus, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { availableUsers } from "../data/mockTeams";
import { Team, TeamSource } from "../types";

export function TeamFormModal({
  team,
  onClose,
  onSave,
}: {
  team: Team | null;
  onClose: () => void;
  onSave: (v: { name: string; source: TeamSource; externalId: string; memberIds?: string[] }) => string;
}) {
  const [name, setName] = useState(team?.name || "");
  const [source, setSource] = useState<TeamSource>(team?.source || "MANUAL");
  const [externalId, setExternalId] = useState(team?.externalId || "");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [memberError, setMemberError] = useState("");
  const [error, setError] = useState("");

  function handleAddMember() {
    if (!selectedUserId) {
      setMemberError("Choose a user to add.");
      return;
    }
    if (selectedUserId === "usr_1104") {
      setMemberError("SoD conflict detected: SOD-FIN-002. This user already holds a conflicting role.");
      return;
    }
    if (!memberIds.includes(selectedUserId)) {
      setMemberIds((prev) => [...prev, selectedUserId]);
    }
    setSelectedUserId("");
    setMemberError("");
  }

  const remainingUsers = availableUsers.filter((u) => !memberIds.includes(u.userId));
  const selectedUsers = memberIds
    .map((id) => availableUsers.find((u) => u.userId === id))
    .filter((u): u is (typeof availableUsers)[number] => Boolean(u));

  return (
    <Modal
      title={team ? "Edit Team" : "Create Team"}
      subtitle={
        team
          ? "Update team details and directory reference."
          : "Create a team to group client users for shared role assignments."
      }
      icon={<Users size={21} />}
      onClose={onClose}
      onSubmit={() => {
        const e = onSave({ name, source, externalId, memberIds });
        setError(e);
      }}
      submitLabel={team ? "Save Changes" : "Create Team"}
      width="650px"
    >
      <div className="form-grid">
        <Field label="Team Name" required>
          <input
            className="input"
            maxLength={100}
            placeholder="e.g. Finance Operations"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="Source" required>
          <select
            className="input"
            value={source}
            disabled={!!team}
            onChange={(e) => setSource(e.target.value as TeamSource)}
          >
            <option>MANUAL</option>
            <option>SCIM</option>
            <option>IDP_GROUP</option>
          </select>
        </Field>
        <div className="span-2">
          <Field
            label="External ID"
            hint="Directory group identifier. Required only when synchronizing from SCIM or an identity provider."
          >
            <input
              className="input"
              maxLength={200}
              placeholder="Enter directory group ID (optional)"
              value={externalId}
              onChange={(e) => setExternalId(e.target.value)}
            />
          </Field>
        </div>

        {!team && (
          <div className="span-2">
            <Field label="Initial Members" hint="Optionally add client users while creating this team.">
              <div className="add-member" style={{ marginBottom: selectedUsers.length ? 10 : 0 }}>
                <select
                  className="input"
                  value={selectedUserId}
                  onChange={(e) => {
                    setSelectedUserId(e.target.value);
                    setMemberError("");
                  }}
                >
                  <option value="">Select an active or invited user</option>
                  {remainingUsers.map((u) => (
                    <option key={u.userId} value={u.userId}>
                      {u.name} · {u.email} ({u.status})
                    </option>
                  ))}
                </select>
                <Button type="button" variant="secondary" onClick={handleAddMember}>
                  <UserPlus size={16} /> Add
                </Button>
              </div>
              {memberError && (
                <div className="notice notice-danger" style={{ marginTop: 8 }}>
                  <AlertCircle size={16} />
                  {memberError}
                </div>
              )}
              {selectedUsers.length > 0 && (
                <div className="selected-members-chips">
                  {selectedUsers.map((u) => (
                    <span key={u.userId} className="member-chip">
                      <span>{u.name}</span>
                      <small>{u.email}</small>
                      <button
                        type="button"
                        aria-label={`Remove ${u.name}`}
                        onClick={() => setMemberIds((prev) => prev.filter((id) => id !== u.userId))}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </Field>
          </div>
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
