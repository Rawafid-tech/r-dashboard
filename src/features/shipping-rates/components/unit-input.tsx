import type { ComponentProps } from "react";
import { Input } from "@/shared/components/ui";
import { cn } from "@/shared/lib/utils";

interface UnitInputProps extends Omit<ComponentProps<typeof Input>, "type"> {
  unit: string;
  wrapperClassName?: string;
}

/** A decimal input with its unit (kg, EGP, %) shown inside the field. Numbers read left to right. */
export function UnitInput({ unit, className, wrapperClassName, ...props }: UnitInputProps) {
  return (
    <div dir="ltr" className={cn("relative", wrapperClassName)}>
      <Input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        className={cn("pe-12 text-left tabular-nums", className)}
        {...props}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
      >
        {unit}
      </span>
    </div>
  );
}
