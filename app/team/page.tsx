import {shareCard} from '@/lib/brand';
import type { Metadata } from "next";
import { TeamSection } from "@/components/team-section";
import { site } from "@/lib/website";

const description = "Meet the team building KampusOne for students everywhere, starting at the University of Benin in Nigeria.";
export const revalidate = 45;
export const metadata: Metadata = {
  title: "Team", description, alternates: { canonical: site + "/team" },
  openGraph: { url: site + "/team", title: "The KampusOne team", description, images: [shareCard] },
};

export default function TeamPage() {
  return <TeamSection page />;
}
