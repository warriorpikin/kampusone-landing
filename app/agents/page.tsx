import {shareCard} from '@/lib/brand';
import type { Metadata } from "next";

import { AccessGate } from "@/components/access-gate";
import { AgentApplication } from "@/components/agent-application";
import { AgentsWelcome } from "@/components/agents-welcome";
import { site } from "@/lib/website";

const description = "Sell to students, teach a course or deliver orders with KampusOne. Agent applications start at participating campuses in Nigeria.";
export const metadata: Metadata = { title: "Sell, teach or deliver on campus", description, alternates: { canonical: site + "/agents" }, openGraph: { url: site + "/agents", title: "Work with your campus", description, images: [shareCard] } };

export default function AgentsPage() {
  return (
    <AccessGate surface="agents" welcome={<AgentsWelcome />}>
      <AgentApplication />
    </AccessGate>
  );
}
