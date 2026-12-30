import { AccessGate } from "@/components/access-gate";
import { PayoutSetupWorkspace } from "@/components/payout-setup-workspace";

export const metadata = { title: "Payout setup", robots: { index: false, follow: false } };

export default function PayoutSetupPage() {
  return <AccessGate surface="agents"><PayoutSetupWorkspace /></AccessGate>;
}
