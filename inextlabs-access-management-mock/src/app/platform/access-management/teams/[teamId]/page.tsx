import { TeamDetailsPage } from "@/features/teams/components/TeamDetailsPage";
import { initialTeams } from "@/features/teams/data/mockTeams";

export function generateStaticParams() {
  return initialTeams.map((t) => ({ teamId: t.teamId }));
}

export default async function Page({ params }: { params: Promise<{ teamId: string }> }) {
  const { teamId } = await params;
  return <TeamDetailsPage teamId={teamId} />;
}
