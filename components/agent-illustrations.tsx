import styles from "./agent-intake.module.css";
import scene from "./agents-welcome.module.css";

export const roles = [
  {
    type: "VENDOR",
    hash: "sell",
    name: "Vendor",
    title: "Sell",
    heading: "Open your",
    accent: "campus shop.",
    caption: "Sell products on campus",
    text: "From lunch packs to handmade bags, list your products and manage student orders in one place.",
    notification: "New order",
    detail: "Jollof and chicken · Hall 2",
    outline:
      "M3 10.5V20h18v-9.5M2 8l2-5h16l2 5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0ZM9 20v-6h6v6",
  },
  {
    type: "TUTOR",
    hash: "teach",
    name: "Tutor",
    title: "Teach",
    heading: "Share what",
    accent: "you know.",
    caption: "Teach courses and tutorials",
    text: "Turn a hard topic into a tutorial. Share your notes and videos, then take bookings from students.",
    notification: "New booking",
    detail: "Calculus · Friday, 2 pm",
    outline:
      "M2 5c3-1.5 7-1.5 10 1 3-2.5 7-2.5 10-1v14c-3-1.5-7-1.5-10 1-3-2.5-7-2.5-10-1V5Zm10 1v14",
  },
  {
    type: "RIDER",
    hash: "deliver",
    name: "Rider",
    title: "Deliver",
    heading: "Deliver on",
    accent: "your route.",
    caption: "Deliver orders to students",
    text: "Pick up an order from a campus shop, find the student and confirm the handover in the app.",
    notification: "Ready to collect",
    detail: "Main gate · Engineering",
    outline:
      "M8.5 17a3.25 3.25 0 1 1-6.5 0 3.25 3.25 0 0 1 6.5 0ZM22 17a3.25 3.25 0 1 1-6.5 0 3.25 3.25 0 0 1 6.5 0ZM18.75 17 15 5h-3M16 8h3M5 17l4-7h7M9 10l2.5 7h-6M7 7h3",
  },
] as const;

export type AgentRole = (typeof roles)[number];
export function RoleIcon({ role }: { role: AgentRole }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={role.outline} />
    </svg>
  );
}

export function RoleArt({ role }: { role: AgentRole }) {
  return <span className={scene.art} data-art={role.hash} aria-hidden="true" />;
}

export function AgentPoster({ role }: { role: AgentRole }) {
  return (
    <div className={scene.poster} data-scene={role.hash} aria-hidden="true">
      <div className={scene.rings} />
      <div className={scene.motion} key={role.hash}>
        <RoleArt role={role} />
        <div className={scene.note}>
          <span className={scene.badge}>
            <RoleIcon role={role} />
          </span>
          <span>
            <strong>{role.notification}</strong>
            <small>{role.detail}</small>
          </span>
        </div>
      </div>
    </div>
  );
}

export function AgentRoleChoices({
  value,
  onChange,
}: {
  value: string;
  onChange(value: string): void;
}) {
  return (
    <fieldset className={styles.roleField}>
      <legend className={styles.sr}>Choose your agent role</legend>
      {roles.map((role) => (
        <label
          className={styles.roleOption}
          key={role.type}
          data-selected={value === role.type}
        >
          <RoleArt role={role} />
          <span>
            <strong>{role.name}</strong>
            <small>{role.caption}</small>
          </span>
          <input
            type="radio"
            name="agentType"
            value={role.type}
            checked={value === role.type}
            onChange={() => onChange(role.type)}
          />
        </label>
      ))}
    </fieldset>
  );
}
