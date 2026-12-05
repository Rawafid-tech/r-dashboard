import { useTranslation } from "react-i18next";
import { IntegrationsHome } from "@/features/integrations";
import { useDocumentMeta } from "@/shared/hooks/use-document-meta";

export function IntegrationsPage() {
  const { t } = useTranslation("integrations");

  useDocumentMeta(t("metaTitle"), t("metaDescription"));

  return <IntegrationsHome />;
}
