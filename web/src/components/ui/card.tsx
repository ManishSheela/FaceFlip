import * as React from "react";
import { cn } from "@/lib/utils";

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  as?: React.ElementType;
};

export function Card({ as: Comp = "div", className, ...props }: CardProps) {
  return <Comp className={cn("surface-card", className)} {...props} />;
}
