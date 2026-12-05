import { useMemo } from "react";
import { AlertTriangle, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CarrierMark } from "@/features/shipping-partners/components/carrier-mark";
import { carrierDisplayName } from "@/features/shipping-partners/lib/carrier-label";
import { hasCoverageGap } from "@/features/shipping-rates/lib/shipping-rates-rows";
import type { ShippingRatesRow } from "@/features/shipping-rates/types";
import {
  DataTable,
  type DataTableColumn,
} from "@/shared/components/data-display/data-table";
import { Badge, Button } from "@/shared/components/ui";

export type ShippingRatesRowAction = "edit" | "view" | "delete";

interface ShippingRatesTableProps {
  rows: ShippingRatesRow[];
  totalGovernorates: number;
  canManage: boolean;
  isFetching?: boolean;
  onRowAction: (action: ShippingRatesRowAction, row: ShippingRatesRow) => void;
}

function intlLocale(locale: string): string {
  return locale.startsWith("ar") ? "ar-EG" : "en-GB";
}

function formatUpdatedAt(iso: string, locale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(intlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatNumber(value: number, locale: string): string {
  return value.toLocaleString(intlLocale(locale), { maximumFractionDigits: 2 });
}

function CoverageCell({
  row,
  totalGovernorates,
  locale,
}: {
  row: ShippingRatesRow;
  totalGovernorates: number;
  locale: string;
}) {
  const { t } = useTranslation("shippingRates");
  if (!row.card) return <span className="text-muted-foreground">{t("table.none")}</span>;

  const gap = hasCoverageGap(row.card, totalGovernorates);
  return (
    <span className="flex flex-col gap-0.5">
      <span
        className={
          gap
            ? "inline-flex items-center gap-1.5 font-medium text-warning-text"
            : "text-foreground"
        }
      >
        {gap ? <AlertTriangle className="size-3.5" aria-hidden="true" /> : null}
        {t("table.coverageValue", {
          count: formatNumber(row.card.governoratesCount, locale),
          total: formatNumber(totalGovernorates, locale),
        })}
      </span>
      {gap ? (
        <span className="max-w-[16rem] text-xs text-muted-foreground">
          {t("table.coverageGap")}
        </span>
      ) : null}
    </span>
  );
}

function RowActions({
  row,
  canManage,
  onRowAction,
}: {
  row: ShippingRatesRow;
  canManage: boolean;
  onRowAction: ShippingRatesTableProps["onRowAction"];
}) {
  const { t } = useTranslation("shippingRates");
  const name = row.connectionName;

  if (!canManage) {
    if (!row.card) return null;
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={t("actions.viewFor", { name })}
        onClick={() => onRowAction("view", row)}
      >
        <Eye aria-hidden="true" />
        {t("actions.view")}
      </Button>
    );
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      <Button
        type="button"
        variant={row.card ? "outline" : "default"}
        size="sm"
        aria-label={t(row.card ? "actions.editFor" : "actions.addFor", { name })}
        onClick={() => onRowAction("edit", row)}
      >
        {row.card ? <Pencil aria-hidden="true" /> : <Plus aria-hidden="true" />}
        {row.card ? t("actions.edit") : t("actions.add")}
      </Button>
      {row.card ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="text-destructive-text hover:text-destructive-text"
          aria-label={t("actions.deleteFor", { name })}
          title={t("actions.delete")}
          onClick={() => onRowAction("delete", row)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}

export function ShippingRatesTable({
  rows,
  totalGovernorates,
  canManage,
  isFetching,
  onRowAction,
}: ShippingRatesTableProps) {
  const { t, i18n } = useTranslation("shippingRates");
  const locale = i18n.language;

  const columns = useMemo<DataTableColumn<ShippingRatesRow>[]>(() => {
    const carrierName = (row: ShippingRatesRow) =>
      carrierDisplayName(
        { code: row.carrierCode, nameEn: row.carrierNameEn, nameAr: row.carrierNameAr },
        locale,
      );

    return [
      {
        id: "account",
        header: t("table.account"),
        cell: (row) => (
          <span className="flex items-center gap-2">
            <CarrierMark
              code={row.carrierCode}
              name={carrierName(row)}
              logoUrl={row.carrierLogoUrl}
              className="size-8"
            />
            <span className="min-w-0">
              <span className="block font-medium text-foreground">{row.connectionName}</span>
              <span className="block text-xs text-muted-foreground">{carrierName(row)}</span>
            </span>
          </span>
        ),
      },
      {
        id: "status",
        header: t("table.status"),
        cell: (row) => (
          <Badge variant={row.active ? "success" : "muted"}>
            {row.active ? t("table.active") : t("table.inactive")}
          </Badge>
        ),
      },
      {
        id: "rateCard",
        header: t("table.rateCard"),
        cell: (row) => (
          <Badge variant={row.card ? "success" : "muted"}>
            {row.card ? t("table.hasCard") : t("table.noCard")}
          </Badge>
        ),
      },
      {
        id: "coverage",
        header: t("table.coverage"),
        cell: (row) => (
          <CoverageCell row={row} totalGovernorates={totalGovernorates} locale={locale} />
        ),
      },
      {
        id: "zones",
        header: t("table.zones"),
        cell: (row) =>
          row.card ? (
            <span className="tabular-nums">{formatNumber(row.card.zonesCount, locale)}</span>
          ) : (
            <span className="text-muted-foreground">{t("table.none")}</span>
          ),
      },
      {
        id: "includedKg",
        header: t("table.includedKg"),
        cell: (row) =>
          row.card ? (
            t("table.kgValue", { value: formatNumber(row.card.includedKg, locale) })
          ) : (
            <span className="text-muted-foreground">{t("table.none")}</span>
          ),
      },
      {
        id: "updated",
        header: t("table.updated"),
        cell: (row) =>
          row.card ? (
            <time dateTime={row.card.updatedAt} className="text-muted-foreground">
              {formatUpdatedAt(row.card.updatedAt, locale)}
            </time>
          ) : (
            <span className="text-muted-foreground">{t("table.none")}</span>
          ),
      },
    ];
  }, [locale, t, totalGovernorates]);

  return (
    <DataTable
      data={rows}
      columns={columns}
      getRowKey={(row) => row.connectionId}
      caption={t("table.caption")}
      minWidth="980px"
      isFetching={isFetching}
      toolbar={{ title: t("table.toolbarTitle") }}
      search={false}
      sort={false}
      filters={false}
      pagination={false}
      actionsColumnHeader={<span className="sr-only">{t("table.actions")}</span>}
      rowActions={(row) => (
        <RowActions row={row} canManage={canManage} onRowAction={onRowAction} />
      )}
      mobile={{
        renderRow: (row) => {
          const name = carrierDisplayName(
            { code: row.carrierCode, nameEn: row.carrierNameEn, nameAr: row.carrierNameAr },
            locale,
          );
          return (
            <article className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <CarrierMark code={row.carrierCode} name={name} logoUrl={row.carrierLogoUrl} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-foreground">{row.connectionName}</h3>
                  <p className="text-sm text-muted-foreground">{name}</p>
                </div>
                <Badge variant={row.active ? "success" : "muted"}>
                  {row.active ? t("table.active") : t("table.inactive")}
                </Badge>
              </div>
              {row.card ? (
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <div className="col-span-2">
                    <dt className="text-muted-foreground">{t("table.coverage")}</dt>
                    <dd>
                      <CoverageCell
                        row={row}
                        totalGovernorates={totalGovernorates}
                        locale={locale}
                      />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t("table.zones")}</dt>
                    <dd className="tabular-nums">{formatNumber(row.card.zonesCount, locale)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t("table.includedKg")}</dt>
                    <dd>
                      {t("table.kgValue", { value: formatNumber(row.card.includedKg, locale) })}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-muted-foreground">{t("table.updated")}</dt>
                    <dd>
                      <time dateTime={row.card.updatedAt}>
                        {formatUpdatedAt(row.card.updatedAt, locale)}
                      </time>
                    </dd>
                  </div>
                </dl>
              ) : (
                <Badge variant="muted" className="self-start">
                  {t("table.noCard")}
                </Badge>
              )}
              <RowActions row={row} canManage={canManage} onRowAction={onRowAction} />
            </article>
          );
        },
      }}
    />
  );
}
