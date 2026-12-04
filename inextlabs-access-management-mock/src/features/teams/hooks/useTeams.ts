"use client";
import { useEffect, useMemo, useState } from "react";
import { initialTeams, initialMembers, availableUsers, mockTeamRoles } from "../data/mockTeams";
import { Team, TeamMember, TeamSource } from "../types";

type StoreState = {
  teams: Team[];
  members: Record<string, TeamMember[]>;
};

let store: StoreState = {
  teams: initialTeams,
  members: initialMembers,
};

const listeners = new Set<() => void>();

function setStore(updater: (prev: StoreState) => StoreState) {
  store = updater(store);
  listeners.forEach((l) => l());
}

export function useTeams() {
  const [state, setState] = useState<StoreState>(store);
  const [source, setSource] = useState("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Team | null>(null);
  const [modal, setModal] = useState<"create" | "edit" | "delete" | null>(null);

  useEffect(() => {
    const sync = () => setState(store);
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  const filtered = useMemo(
    () =>
      state.teams.filter(
        (t) =>
          (source === "All" || t.source === source) &&
          `${t.name} ${t.teamId} ${t.externalId || ""}`.toLowerCase().includes(query.toLowerCase())
      ),
    [state.teams, source, query]
  );

  const pageSize = 5;
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  function saveTeam(data: { name: string; source: TeamSource; externalId: string; memberIds?: string[] }, targetTeamId?: string) {
    const name = data.name.trim();
    if (!name) return "Team name is required.";
    const editingId = targetTeamId ?? (modal === "edit" ? selected?.teamId : undefined);
    const duplicate = state.teams.some(
      (t) => t.name.toLowerCase() === name.toLowerCase() && t.teamId !== editingId
    );
    if (duplicate) return "A team with this name already exists for this client.";

    if (editingId) {
      setStore((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.teamId === editingId
            ? { ...t, name, externalId: data.externalId || null, updatedAt: new Date().toISOString() }
            : t
        ),
      }));
    } else {
      const baseId = `team_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "new"}`;
      const teamId = state.teams.some((t) => t.teamId === baseId) ? `${baseId}_${Date.now().toString().slice(-4)}` : baseId;
      const now = new Date().toISOString();
      const chosenIds = data.memberIds || [];
      const newMembers: TeamMember[] = chosenIds
        .map((id) => availableUsers.find((u) => u.userId === id))
        .filter((u): u is (typeof availableUsers)[number] => Boolean(u))
        .map((u) => ({
          userId: u.userId,
          name: u.name,
          email: u.email,
          status: u.status as "ACTIVE" | "INVITED",
          source: "MANUAL" as TeamSource,
          joinedAt: now,
        }));

      setStore((prev) => ({
        teams: [
          {
            teamId,
            name,
            source: data.source,
            externalId: data.externalId || null,
            memberCount: newMembers.length,
            updatedAt: now,
          },
          ...prev.teams,
        ],
        members: {
          ...prev.members,
          [teamId]: newMembers,
        },
      }));
    }
    setModal(null);
    setSelected(null);
    return "";
  }

  function removeTeam(targetTeamId?: string) {
    const id = targetTeamId ?? selected?.teamId;
    if (!id) return;
    setStore((prev) => ({
      ...prev,
      teams: prev.teams.filter((t) => t.teamId !== id),
    }));
    setSelected(null);
    setModal(null);
  }

  function addMember(teamId: string, userId: string) {
    const user = availableUsers.find((u) => u.userId === userId);
    if (!user) return "Choose a user to add.";
    const list = state.members[teamId] || [];
    if (list.some((m) => m.userId === userId)) return "This user is already a member of the team.";
    if (userId === "usr_1104") return "SoD conflict detected: SOD-FIN-002. This user already holds a conflicting role.";
    const next: TeamMember[] = [
      ...list,
      {
        userId: user.userId,
        name: user.name,
        email: user.email,
        status: user.status as "ACTIVE" | "INVITED",
        source: "MANUAL" as TeamSource,
        joinedAt: new Date().toISOString(),
      },
    ];
    setStore((prev) => ({
      teams: prev.teams.map((t) => (t.teamId === teamId ? { ...t, memberCount: next.length, updatedAt: new Date().toISOString() } : t)),
      members: { ...prev.members, [teamId]: next },
    }));
    return "";
  }

  function addMembers(teamId: string, userIds: string[]) {
    if (!userIds.length) return "Select at least one user to add.";
    const list = state.members[teamId] || [];
    const conflicts = userIds
      .filter((id) => id === "usr_1104")
      .map((id) => availableUsers.find((u) => u.userId === id)?.name || id);
    if (conflicts.length) {
      return `SoD conflict detected (SOD-FIN-002) for ${conflicts.join(", ")}. Deselect conflicting users to continue.`;
    }
    const now = new Date().toISOString();
    const toAdd: TeamMember[] = userIds
      .filter((id) => !list.some((m) => m.userId === id))
      .map((id) => availableUsers.find((u) => u.userId === id))
      .filter((u): u is (typeof availableUsers)[number] => Boolean(u))
      .map((u) => ({
        userId: u.userId,
        name: u.name,
        email: u.email,
        status: u.status as "ACTIVE" | "INVITED",
        source: "MANUAL" as TeamSource,
        joinedAt: now,
      }));
    if (!toAdd.length) return "Selected users are already members of this team.";
    const next = [...list, ...toAdd];
    setStore((prev) => ({
      teams: prev.teams.map((t) => (t.teamId === teamId ? { ...t, memberCount: next.length, updatedAt: now } : t)),
      members: { ...prev.members, [teamId]: next },
    }));
    return "";
  }

  function removeMember(teamId: string, userId: string) {
    const next = (state.members[teamId] || []).filter((m) => m.userId !== userId);
    setStore((prev) => ({
      teams: prev.teams.map((t) => (t.teamId === teamId ? { ...t, memberCount: next.length, updatedAt: new Date().toISOString() } : t)),
      members: { ...prev.members, [teamId]: next },
    }));
  }

  return {
    teams: state.teams,
    filtered,
    pageRows,
    source,
    setSource,
    query,
    setQuery,
    page,
    setPage,
    selected,
    setSelected,
    members: state.members,
    modal,
    setModal,
    saveTeam,
    removeTeam,
    addMember,
    addMembers,
    removeMember,
    availableUsers,
    getTeamRoles: (teamId: string) => mockTeamRoles[teamId] || [],
  };
}
