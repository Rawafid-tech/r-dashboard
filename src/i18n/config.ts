import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { STORAGE_KEYS } from "@/shared/lib/constants";

import commonAr from "./locales/ar/common.json";
import commonEn from "./locales/en/common.json";
import authAr from "./locales/ar/auth.json";
import authEn from "./locales/en/auth.json";
import dashboardAr from "./locales/ar/dashboard.json";
import dashboardEn from "./locales/en/dashboard.json";
import settingsAr from "./locales/ar/settings.json";
import settingsEn from "./locales/en/settings.json";
import billingAr from "./locales/ar/billing.json";
import billingEn from "./locales/en/billing.json";
import adminAr from "./locales/ar/admin.json";
import adminEn from "./locales/en/admin.json";
import rolesAr from "./locales/ar/roles.json";
import rolesEn from "./locales/en/roles.json";
import usersAr from "./locales/ar/users.json";
import usersEn from "./locales/en/users.json";
import locationsAr from "./locales/ar/locations.json";
import locationsEn from "./locales/en/locations.json";
import shippingBoxesAr from "./locales/ar/shipping-boxes.json";
import shippingBoxesEn from "./locales/en/shipping-boxes.json";
import shippingPartnersAr from "./locales/ar/shipping-partners.json";
import shippingPartnersEn from "./locales/en/shipping-partners.json";
import shippingRatesAr from "./locales/ar/shipping-rates.json";
import shippingRatesEn from "./locales/en/shipping-rates.json";
import productsAr from "./locales/ar/products.json";
import productsEn from "./locales/en/products.json";
import walletAr from "./locales/ar/wallet.json";
import walletEn from "./locales/en/wallet.json";
import ordersAr from "./locales/ar/orders.json";
import ordersEn from "./locales/en/orders.json";
import shipmentsAr from "./locales/ar/shipments.json";
import shipmentsEn from "./locales/en/shipments.json";
import notificationsAr from "./locales/ar/notifications.json";
import notificationsEn from "./locales/en/notifications.json";
import returnsAr from "./locales/ar/returns.json";
import returnsEn from "./locales/en/returns.json";
import exchangesAr from "./locales/ar/exchanges.json";
import exchangesEn from "./locales/en/exchanges.json";
import trackingAr from "./locales/ar/tracking.json";
import trackingEn from "./locales/en/tracking.json";
import integrationsAr from "./locales/ar/integrations.json";
import integrationsEn from "./locales/en/integrations.json";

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
  en: {
    common: commonEn,
    auth: authEn,
    dashboard: dashboardEn,
    settings: settingsEn,
    billing: billingEn,
    admin: adminEn,
    roles: rolesEn,
    users: usersEn,
    locations: locationsEn,
    shippingBoxes: shippingBoxesEn,
    shippingPartners: shippingPartnersEn,
    shippingRates: shippingRatesEn,
    products: productsEn,
    wallet: walletEn,
    orders: ordersEn,
    shipments: shipmentsEn,
    notifications: notificationsEn,
    returns: returnsEn,
    exchanges: exchangesEn,
    tracking: trackingEn,
    integrations: integrationsEn,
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
    ns: Object.keys(resources.en),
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

export default i18n;
