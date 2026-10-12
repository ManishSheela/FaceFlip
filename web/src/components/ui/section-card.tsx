import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "./card";

interface SectionCardProps {
  /** Uppercase kicker label shown in the header. */
  kicker: string;
  /** Optional leading icon (typically a lucide icon at 13px, accent stroke). */
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function SectionCard({
  kicker,
  icon,
  children,
  className,
  bodyClassName,
}: SectionCardProps) {
  return (
    <Card className={cn("shadow-elev-sm", className)}>
      <div className="flex items-center gap-2 border-b border-divider px-4 py-2.5">
        {icon && <span className="text-accent">{icon}</span>}
        <span className="card-kicker">{kicker}</span>
      </div>
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </Card>
  );
}
