import { useTranslation } from "react-i18next";
import { PermissionGate } from "@/features/auth/components/permission-gate";
import { ShippingRatesHome } from "@/features/shipping-rates";
import { MerchantPermission } from "@/shared/hooks/use-merchant-permissions";
import { useDocumentMeta } from "@/shared/hooks/use-document-meta";

export function ShippingRatesPage() {
  const { t } = useTranslation("shippingRates");

  useDocumentMeta(t("metaTitle"), t("metaDescription"));

  return (
    <PermissionGate permission={MerchantPermission.SHIPPING_RATE_READ}>
      <ShippingRatesHome />
    </PermissionGate>
  );
}
