import { cache } from "react";
import { apiOrigin } from "./website";

export type Person = { id: string; name: string; role: string; bio: string; photo: string | null };

// The public site and the Worker roll out separately. Preserve the original team
// on an older API, but always respect a successful response with zero profiles.
const original: Person[] = [
  { id: "gideon", photo: "gideon", name: "Gideon Igiehon Aisosa", role: "Founder & CEO", bio: "A Computer Engineering student at the University of Benin, Gideon started KampusOne and leads product and engineering." },
  { id: "orobosa", photo: "orobosa", name: "Orobosa", role: "Co-founder & CMO", bio: "Orobosa leads marketing and brings KampusOne to students on campus." },
  { id: "joshua", photo: "joshua", name: "Joshua", role: "Co-founder & COO", bio: "Joshua runs day-to-day operations and coordinates the team behind KampusOne." },
];

export const team = cache(async (): Promise<Person[] | null> => {
  try {
    const response = await fetch(apiOrigin + "/v1/website/team", {
      next: { revalidate: 45 }, signal: AbortSignal.timeout(12000),
    });
    if (response.status === 404) return original;
    if (!response.ok) return null;
    const { members } = await response.json() as { members: Person[] };
    return Array.isArray(members) ? members : null;
  } catch {
    return process.env.NODE_ENV === "development" ? original : null;
  }
});
