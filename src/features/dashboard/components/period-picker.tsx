import { useId } from "react";
import { CalendarRange } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  DatePicker,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  parseISODate,
} from "@/shared/components/ui";
import { STATS_PERIODS, type StatsPeriod } from "@/features/dashboard/lib/period";

interface PeriodSelectProps {
  period: StatsPeriod;
  onChange: (period: StatsPeriod) => void;
}

export function PeriodSelect({ period, onChange }: PeriodSelectProps) {
  const { t } = useTranslation("dashboard");

  return (
    <Select value={period} onValueChange={(value) => onChange(value as StatsPeriod)}>
      <SelectTrigger aria-label={t("period.label")} className="h-9 w-44 bg-card">
        <CalendarRange className="size-4 text-muted-foreground" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-start">
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent align="end">
        {STATS_PERIODS.map((option) => (
          <SelectItem key={option} value={option}>
            {t(`period.${option}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface CustomRangeFieldsProps {
  from: string;
  lastDay: string;
  today: string;
  invalid: boolean;
  onChange: (dates: { from?: string; lastDay?: string }) => void;
}

export function CustomRangeFields({
  from,
  lastDay,
  today,
  invalid,
  onChange,
}: CustomRangeFieldsProps) {
  const { t } = useTranslation("dashboard");
  const fromId = useId();
  const toId = useId();
  const errorId = useId();
  const todayDate = parseISODate(today);
  const shared = {
    clearable: false,
    disabledDates: todayDate ? { after: todayDate } : undefined,
    endMonth: todayDate,
    "aria-invalid": invalid,
    "aria-describedby": invalid ? errorId : undefined,
  };

  return (
    <div className="grid gap-3 sm:w-[28rem] sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor={fromId}>{t("period.from")}</Label>
        <DatePicker
          {...shared}
          id={fromId}
          aria-label={t("period.from")}
          value={from}
          onChange={(value) => onChange({ from: value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={toId}>{t("period.to")}</Label>
        <DatePicker
          {...shared}
          id={toId}
          aria-label={t("period.to")}
          value={lastDay}
          onChange={(value) => onChange({ lastDay: value })}
        />
      </div>
      {invalid ? (
        <p id={errorId} role="alert" className="text-sm text-destructive-text sm:col-span-2">
          {t("period.invalid")}
        </p>
      ) : null}
    </div>
  );
}
