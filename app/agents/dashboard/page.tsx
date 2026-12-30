import { AccessGate } from "@/components/access-gate";
import { AgentDashboard } from "@/components/agent-dashboard";

export const metadata = { title: "Agent dashboard", robots: { index: false, follow: false } };

export default function AgentDashboardPage() {
  return <AccessGate surface="agents"><AgentDashboard /></AccessGate>;
}
