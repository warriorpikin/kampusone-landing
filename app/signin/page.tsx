import { Suspense } from "react";
import { AccountFrame } from "@/components/account-frame";
import { AccountForm } from "@/components/account-form";

export const metadata = { title: "Sign in", robots: { index: false, follow: true } };

export default function Page() {
  return <AccountFrame>
    <Suspense fallback={<p role="status">Loading your account…</p>}><AccountForm mode="signin" /></Suspense>
  </AccountFrame>;
}
