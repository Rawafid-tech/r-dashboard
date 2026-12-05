# Shipping rates

5 December 2026. **Status: live on staging (rawafid.softizone.net) since 5 December 2026 (PR #91).**

Merchants type in the prices their contract with each shipping company gives (no carrier API
quotes them). The booking screens then show what each order would cost, and each shipment keeps
the estimate it was booked with. Every figure is **an estimate from the merchant's own rate card**:
label it that way, never "price" or "charged". Rawafid collects nothing.

## §1 The "Shipping rates" screen (new page)

New catalog page `page:shippingRates` (after Shipping partners) with `shippingRate:read` and
`shippingRate:manage`. Owners always have both.

A rate card belongs to one **connection** (one shipping-company account). Show one row per
connection from `GET /api/carrier-connections`, and mark those with a card from:

`GET /api/shipping-rates`

```json
[
  {
    "connection": { "id": "…", "name": "Bosta main", "carrierCode": "bosta",
                    "carrierNameEn": "Bosta", "carrierNameAr": "بوسطة", "carrierLogoUrl": "…",
                    "active": true },
    "currency": "EGP",
    "includedKg": 3.00,
    "zonesCount": 3,
    "governoratesCount": 27,
    "updatedAt": "2026-12-05T10:00:00Z"
  }
]
```

"27 of 27 governorates" is worth showing; fewer means some orders will have no estimate.

## §2 The card editor

`GET /api/shipping-rates/{connectionId}` → 404 `rates.cardNotFound` when it has none (show an
empty editor).

`PUT /api/shipping-rates/{connectionId}` creates or **replaces the whole card** (zones left out are
removed). Body:

```json
{
  "includedKg": 3,
  "codFeePercent": 1,
  "codFeeMin": 5,
  "zones": [
    { "name": "Cairo & Giza", "price": 60, "extraKgPrice": 10, "returnPrice": 30,
      "governorateIds": ["<Cairo id>", "<Giza id>"] },
    { "name": "Upper Egypt", "price": 90, "extraKgPrice": 15, "returnPrice": null,
      "governorateIds": ["…", "…"] }
  ]
}
```

| Field | Form |
| --- | --- |
| `includedKg` | "Price covers up to … kg" (0.01–100). Required |
| `codFeePercent`, `codFeeMin` | "Cash-on-delivery fee: …% of the cash, at least …". Both optional; no percent = no fee. A minimum needs a percent (disable the minimum field until a percent is typed) |
| `zones[].name` | Free text, 1–60 chars, unique in the card |
| `zones[].price` | "Price" (up to `includedKg`) |
| `zones[].extraKgPrice` | "Each extra kg". Every kilogram **started** counts: 3.2 kg on 3 kg is one extra kg |
| `zones[].returnPrice` | "If it comes back" (a refused delivery or a return pickup). Optional |
| `zones[].governorateIds` | A multi-select of governorates (`GET /api/public/geo/governorates`, as on the order form). Grey out those already in another zone: a governorate can be in one zone only |

1–30 zones. Amounts: 0–100000, two decimals, always in EGP (there is no currency field; the
response's `currency` is always `EGP`). The response is the card as `GET` returns it, with
each zone's `governorates` (`id`, `code`, `nameEn`, `nameAr`), sorted by code.

`DELETE /api/shipping-rates/{connectionId}` → 204. Deleting a connection also removes its card.

Errors (problem details, `detail` in the request's language):

| Status | Code | When |
| --- | --- | --- |
| 422 | `rates.governorateTwice` | a governorate in two zones; the message names it and both zones |
| 422 | `rates.zoneNameTwice` | two zones with one name (case ignored) |
| 422 | `rates.governorateUnknown` | an id that is not a governorate |
| 422 | `rates.codMinWithoutPercent` | `codFeeMin` without `codFeePercent` |
| 404 | `rates.connectionNotFound` | the connection is not yours |
| 409 | `rates.changedConcurrently` | saved at the same time elsewhere: reload |
| 400 | — | field validation |

## §3 Estimates on the booking screens

`GET /api/shipments/preview`, each row of `POST /api/shipments/preview`, and
`GET /api/shipments/return-preview` / `exchange-preview` gain two fields:

```json
{
  "estimate": {
    "currency": "EGP",
    "zone": "Cairo & Giza",
    "shipping": 70.00,
    "codFee": 5.00,
    "total": 75.00,
    "returnPrice": 30.00
  },
  "estimateReason": null
}
```

- Show `total` next to the chosen company ("≈ 75.00 EGP"), with `shipping` and `codFee` in a
  tooltip, and `returnPrice` as "If returned: 30.00".
- No estimate → `estimate: null` and `estimateReason`:
  - `NO_CARD`: "No rates for this company" with a link to the Shipping rates screen;
  - `NOT_COVERED`: "No rate for this governorate";
  - `NO_RETURN_PRICE` (return previews only): "No return price on the rate card".
- Both are null on a bulk row with no company chosen yet.
- A return pickup's estimate is its zone's `returnPrice` alone (`shipping` and `codFee` are 0). An
  exchange's preview has no cash fee yet; the fee is counted once the price difference is entered
  and it is booked, so the booked shipment's `estimate.total` can be higher than the preview's.
- The weight priced is always the order's whole weight (the weight the carrier is told), also for
  a return or exchange of some of the items.

## §4 Compare companies (new)

`GET /api/shipments/quotes?orderId=…` (`shipment:manage`): a "Compare prices" panel in the booking
dialog.

```json
[
  { "connection": { "id": "…", "name": "Cheap one", "…": "…" },
    "estimate": { "currency": "EGP", "zone": "Cairo", "shipping": 40.00, "codFee": 0.00,
                  "total": 40.00, "returnPrice": null },
    "estimateReason": null },
  { "connection": { "…": "…" }, "estimate": null, "estimateReason": "NOT_COVERED" }
]
```

Active connections with a card only, cheapest first; cards that don't cover the order last.
Clicking a row picks that connection. Connections without a card aren't listed.

## §5 The estimate on the shipment

Every shipment response gains:

```json
{ "estimate": { "currency": "EGP", "shipping": 70.00, "codFee": 5.00, "total": 75.00,
                "returnPrice": 30.00 } }
```

It is what the card said **when it was booked**; editing the card later does not change it. Null
for shipments booked without a card (and everything booked before this release). Show it on the
shipment page as "Estimated cost".
