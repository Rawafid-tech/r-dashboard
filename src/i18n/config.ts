import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { STORAGE_KEYS } from "@/shared/lib/constants";

import commonAr from "./locales/ar/common.json";
import authAr from "./locales/ar/auth.json";
import dashboardAr from "./locales/ar/dashboard.json";
import settingsAr from "./locales/ar/settings.json";
import billingAr from "./locales/ar/billing.json";
import adminAr from "./locales/ar/admin.json";
import rolesAr from "./locales/ar/roles.json";
import usersAr from "./locales/ar/users.json";
import locationsAr from "./locales/ar/locations.json";
import shippingBoxesAr from "./locales/ar/shipping-boxes.json";
import shippingPartnersAr from "./locales/ar/shipping-partners.json";
import shippingRatesAr from "./locales/ar/shipping-rates.json";
import productsAr from "./locales/ar/products.json";
import walletAr from "./locales/ar/wallet.json";
import ordersAr from "./locales/ar/orders.json";
import shipmentsAr from "./locales/ar/shipments.json";
import notificationsAr from "./locales/ar/notifications.json";
import returnsAr from "./locales/ar/returns.json";
import exchangesAr from "./locales/ar/exchanges.json";
import trackingAr from "./locales/ar/tracking.json";
import integrationsAr from "./locales/ar/integrations.json";

const resources = {
  ar: {
    common: commonAr,
    auth: authAr,
    dashboard: dashboardAr,
    settings: settingsAr,
    billing: billingAr,
    admin: adminAr,
    roles: rolesAr,
    users: usersAr,
    locations: locationsAr,
    shippingBoxes: shippingBoxesAr,
    shippingPartners: shippingPartnersAr,
    shippingRates: shippingRatesAr,
    products: productsAr,
    wallet: walletAr,
    orders: ordersAr,
    shipments: shipmentsAr,
    notifications: notificationsAr,
    returns: returnsAr,
    exchanges: exchangesAr,
    tracking: trackingAr,
    integrations: integrationsAr,
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "ar",
    defaultNS: "common",
    // Derived from the bundled resources so a new namespace can't be missed.
    ns: Object.keys(resources.ar),
    interpolation: {
      escapeValue: false,
    },
    detection: {
      // Prefer stored choice; otherwise fall back to Arabic (not browser language)
      order: ["localStorage"],
      lookupLocalStorage: STORAGE_KEYS.LOCALE,
      caches: ["localStorage"],
    },
  });

const loadedLanguages = new Map<string, Promise<void>>([["ar", Promise.resolve()]]);

export function loadLanguage(language: string): Promise<void> {
  let loading = loadedLanguages.get(language);
  if (!loading) {
    loading =
      language === "en"
        ? import("./locales/en").then(({ default: bundles }) => {
            for (const [namespace, bundle] of Object.entries(bundles)) {
              i18n.addResourceBundle("en", namespace, bundle, true, true);
            }
          })
        : Promise.resolve();
    loading = loading.catch((error: unknown) => {
      loadedLanguages.delete(language);
      throw error;
    });
    loadedLanguages.set(language, loading);
  }
  return loading;
}

export default i18n;
