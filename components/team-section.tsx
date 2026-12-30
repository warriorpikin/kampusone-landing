import {brandDescription} from '@/lib/brand';
import Link from "next/link";
import { team } from "@/lib/team";
import { ld, site } from "@/lib/website";
import { TeamDirectory } from "./team-directory";
import styles from "./team.module.css";

export async function TeamSection({ page = false }: { page?: boolean }) {
  const people = await team();
  if (!page && !people?.length) return null;
  const Title = page ? "h1" : "h2";
  return <section className={styles.team + (page ? " " + styles.full : "")} id="team" aria-labelledby="team-title">
    <div className={styles.inner}>
      <div className={styles.heading}>
        <Title className={styles.title} id="team-title">Meet the <span>team.</span></Title>
        {page
          ? <p>We started at the University of Benin in Nigeria. We’re building KampusOne for students everywhere.</p>
          : <Link href="/team" className={styles.link}>Our team</Link>}
      </div>
      {people?.length ? <TeamDirectory people={people} page={page} /> : <p>{people ? "Team profiles will appear here once published." : "We couldn’t load team profiles just now. Please try again shortly."}</p>}
      {page && <div className={styles.contact}>
        <p>What would make your next day on campus easier?</p>
        <Link href="/contact" className={styles.link}>Tell us</Link>
      </div>}
      {page && people?.length ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld({
        "@context": "https://schema.org", "@type": "AboutPage", url: site + "/team", name: "The KampusOne team",
        mainEntity: {
          "@type": "Organization", "@id": site + "/#organization", name: "KampusOne", url: site, description: brandDescription,
          member: people.map(({ name, role, bio, photo }) => ({
            "@type": "Person", name, jobTitle: role, description: bio || undefined,
            image: photo ? site + (["gideon", "orobosa", "joshua"].includes(photo) ? "/assets/images/team/" + photo + "-kampusone-team-1200.webp" : "/api/v1/website/team/photo/" + encodeURIComponent(photo)) : undefined,
          })),
        },
      }) }} /> : null}
    </div>
  </section>;
}
