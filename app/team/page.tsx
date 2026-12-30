import type { Metadata } from "next";
import { TeamSection } from "@/components/team-section";
import { site } from "@/lib/website";

const description = "Meet the people building KampusOne, the student app that started at the University of Benin in Nigeria.";
export const revalidate = 45;
export const metadata: Metadata = {
  title: "Team", description, alternates: { canonical: site + "/team" },
  openGraph: { url: site + "/team", title: "The KampusOne team", description, images: ["/kampusone-share.jpg"] },
};

export default function TeamPage() {
  return <TeamSection page />;
}
