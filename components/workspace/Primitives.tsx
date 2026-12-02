import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { Copy } from "@/lib/workspace";

export function PageHeading({ title, description, children }: {
  title: string; description: string; children?: ReactNode;
}) {
  return <header className="aurum-page-heading"><div><h1>{title}</h1><p>{description}</p></div>{children}</header>;
}

export function Panel({ title, children, className = "", id }: {
  title?: string; children: ReactNode; className?: string; id?: string;
}) {
  return <section id={id} className={`aurum-panel ${className}`}>
    {title && <h2 className="aurum-panel-title">{title}</h2>}
    {children}
  </section>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="aurum-empty">{children}</div>;
}

export function Disclaimer({ copy }: {copy: Copy}) {
  return <aside className="aurum-disclaimer">{copy.disclaimer}</aside>;
}

export function SelectField({ label, children, ...props }: React.ComponentProps<"select"> & {label: string}) {
  return <label className="aurum-field"><span>{label}</span><span className="aurum-select">
    <select {...props}>{children}</select><ChevronDown aria-hidden="true" size={16} />
  </span></label>;
}
