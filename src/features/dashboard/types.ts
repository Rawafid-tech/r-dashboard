import type { OrderSource } from "@/features/orders/types";
import type { ChannelPlatform } from "@/features/integrations/types";
import type { ShipmentKind, ShipmentStatus } from "@/features/shipments/types";

export interface DateRange {
  from: string;
  to: string;
}

export interface OrderCounts {
  pending: number;
  booked: number;
  delivered: number;
  returned: number;
  cancelled: number;
  total: number;
}

export interface CurrencyAmount {
  currency: string;
  amount: number;
}

interface OrderBreakdown {
  orders: OrderCounts;
  deliveryRate: number | null;
  returnRate: number | null;
  codOfDeliveredOrders: CurrencyAmount[];
}

export interface SourceStats extends OrderBreakdown {
  source: OrderSource;
  channel: { id: string; platform: ChannelPlatform; name: string } | null;
}

export interface OrderStats extends OrderBreakdown, DateRange {
  bySource: SourceStats[];
}

export interface GovernorateStats extends OrderBreakdown {
  governorate: { id: string; code: string; nameEn: string; nameAr: string };
}

export interface GovernoratesStats extends DateRange {
  governorates: GovernorateStats[];
}

export interface CarrierRef {
  connectionId: string;
  connectionName: string | null;
  carrierCode: string;
  carrierNameEn: string;
  carrierNameAr: string;
  carrierLogoUrl: string | null;
}

export interface CarrierStats extends CarrierRef {
  deliveries: {
    delivered: number;
    returned: number;
    lost: number;
    failed: number;
    cancelled: number;
    live: number;
    total: number;
  };
  deliveryRate: number | null;
  returnRate: number | null;
}

export interface CarriersStats extends DateRange {
  carriers: CarrierStats[];
}

export interface SpeedStats extends DateRange {
  carriers: {
    carrier: CarrierRef;
    timings: { delivery: { measured: number; averageHours: number | null } };
  }[];
}

export interface PipelineStats {
  booking: number;
  awaitingPickup: number;
  inTransit: number;
  outForDelivery: number;
  returning: number;
  total: number;
}

export interface DailyStats {
  date: string;
  orders: number;
  delivered: number;
  returned: number;
}

export interface FlaggedShipment {
  shipmentId: string;
  orderNumber: string;
  trackingNumber: string | null;
  carrier: CarrierRef;
  kind: ShipmentKind;
  status: ShipmentStatus;
  lastUpdateAt: string;
  issueReason: string | null;
}

export interface FlaggedList {
  count: number;
  shipments: FlaggedShipment[];
}

export interface AttentionStats {
  days: number;
  stuck: FlaggedList;
  issues: FlaggedList;
}
