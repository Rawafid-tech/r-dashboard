import { useId, useMemo, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Input,
} from "@/shared/components/ui";
import {
  governorateName,
  matchesGovernorateSearch,
  type GovernorateOption,
} from "@/features/shipping-rates/lib/governorate-label";
import { cn } from "@/shared/lib/utils";

interface GovernorateMultiSelectProps {
  id: string;
  /** Every governorate, in display order. */
  governorates: GovernorateOption[];
  /** Names for picked ids missing from `governorates` (the list failed to load). */
  fallbackNames?: Map<string, string>;
  value: string[];
  onChange: (next: string[]) => void;
  /** Governorates already in another zone, with that zone's name. */
  takenBy: Map<string, string>;
  /** Governorates in no zone yet. */
  uncoveredIds: string[];
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
}

export function GovernorateMultiSelect({
  id,
  governorates,
  fallbackNames,
  value,
  onChange,
  takenBy,
  uncoveredIds,
  disabled = false,
  invalid = false,
  describedBy,
}: GovernorateMultiSelectProps) {
  const { t, i18n } = useTranslation("shippingRates");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const searchId = useId();
  const locale = i18n.language;

  const selected = useMemo(() => new Set(value), [value]);
  const byId = useMemo(
    () => new Map(governorates.map((item) => [item.id, item])),
    [governorates],
  );

  const selectedChips = useMemo(() => {
    const order = new Map(governorates.map((item, index) => [item.id, index]));
    return [...value]
      .sort((a, b) => (order.get(a) ?? Infinity) - (order.get(b) ?? Infinity))
      .map((governorateId) => {
        const item = byId.get(governorateId);
        return {
          id: governorateId,
          name: item
            ? governorateName(item, locale)
            : (fallbackNames?.get(governorateId) ?? governorateId),
        };
      });
  }, [value, governorates, byId, fallbackNames, locale]);

  const visible = useMemo(
    () => governorates.filter((item) => matchesGovernorateSearch(item, search)),
    [governorates, search],
  );

  const toggle = (governorateId: string, checked: boolean) => {
    if (checked) {
      if (!selected.has(governorateId)) onChange([...value, governorateId]);
      return;
    }
    onChange(value.filter((item) => item !== governorateId));
  };

  const addRemaining = () => {
    const additions = uncoveredIds.filter((item) => !selected.has(item));
    if (additions.length) onChange([...value, ...additions]);
  };

  return (
    <Collapsible open={open && !disabled} onOpenChange={setOpen}>
      <div
        className={cn(
          "rounded-lg border border-border/70 bg-background p-3",
          invalid && "border-destructive",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div
            id={id}
            className="flex min-w-0 flex-1 flex-wrap gap-1.5"
            aria-describedby={describedBy}
          >
            {selectedChips.length === 0 ? (
              <span className="py-1 text-sm text-muted-foreground">
                {t("governoratePicker.none")}
              </span>
            ) : (
              selectedChips.map((chip) => (
                <span
                  key={chip.id}
                  className="inline-flex items-center gap-1 rounded-md bg-primary/10 py-0.5 ps-2 pe-1 text-xs font-medium text-primary ring-1 ring-primary/15"
                >
                  {chip.name}
                  {!disabled ? (
                    <button
                      type="button"
                      className="grid size-4 place-items-center rounded-sm hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={t("governoratePicker.remove", { name: chip.name })}
                      onClick={() => toggle(chip.id, false)}
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  ) : null}
                </span>
              ))
            )}
          </div>

          {!disabled ? (
            <CollapsibleTrigger asChild>
              <Button type="button" variant="outline" size="sm" aria-controls={`${id}-panel`}>
                {open
                  ? t("governoratePicker.done")
                  : value.length
                    ? t("governoratePicker.edit")
                    : t("governoratePicker.choose")}
                <ChevronDown
                  aria-hidden="true"
                  className={cn("transition-transform", open && "rotate-180")}
                />
              </Button>
            </CollapsibleTrigger>
          ) : null}
        </div>

        <CollapsibleContent id={`${id}-panel`}>
          <div className="mt-3 space-y-3 border-t border-border/60 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <label htmlFor={searchId} className="sr-only">
                  {t("governoratePicker.search")}
                </label>
                <Search
                  className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id={searchId}
                  type="search"
                  inputSize="sm"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t("governoratePicker.search")}
                  className="ps-8"
                  autoComplete="off"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={uncoveredIds.every((item) => selected.has(item))}
                onClick={addRemaining}
              >
                {t("governoratePicker.addRemaining")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={value.length === 0}
                onClick={() => onChange([])}
              >
                {t("governoratePicker.clear")}
              </Button>
            </div>

            {visible.length === 0 ? (
              <p className="text-sm text-muted-foreground" role="status">
                {t("governoratePicker.noMatch")}
              </p>
            ) : (
              <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((item) => {
                  const otherZone = takenBy.get(item.id);
                  const isTaken = otherZone !== undefined && !selected.has(item.id);
                  const checkboxId = `${id}-${item.id}`;
                  return (
                    <li key={item.id}>
                      <label
                        htmlFor={checkboxId}
                        className={cn(
                          "flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/60",
                          isTaken && "cursor-not-allowed opacity-50 hover:bg-transparent",
                        )}
                      >
                        <Checkbox
                          id={checkboxId}
                          className="mt-0.5"
                          checked={selected.has(item.id)}
                          disabled={isTaken}
                          onCheckedChange={(checked) => toggle(item.id, checked === true)}
                        />
                        <span className="min-w-0">
                          <span className="block text-foreground">
                            {governorateName(item, locale)}
                          </span>
                          {isTaken ? (
                            <span className="block text-xs text-muted-foreground">
                              {t("governoratePicker.inZone", { zone: otherZone })}
                            </span>
                          ) : null}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
