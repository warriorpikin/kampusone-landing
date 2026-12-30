import type { ReactNode } from "react";

// Applications, dashboard and payouts share the main site menu.
export function PortalShell({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  active: "agents" | "admin" | "engineering";
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="agent-workspace">
      <div className="portal-header">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
