# Out for delivery

5 December 2026 (Part 2; Part 1 is `2026-12-05-shipping-rates.md`). **Status: live on staging
(rawafid.softizone.net) since 5 December 2026 (PR #92).**

Carriers report when a courier sets off to the customer. Until now that was folded into
`IN_TRANSIT`; it is now a shipment status of its own, a step on the public tracking bar, and a
notification.

## §1 New shipment status `OUT_FOR_DELIVERY`

It sits between `IN_TRANSIT` and `DELIVERED` on a delivery (and on an exchange, before the swap).

| `status` | Meaning | English | Arabic |
| --- | --- | --- | --- |
| `OUT_FOR_DELIVERY` | a courier is on the way to the receiver with it | Out for delivery | خرجت للتوصيل |

How it moves:

- `IN_TRANSIT` (or `BOOKED`, if the carrier skipped the pickup scan) → `OUT_FOR_DELIVERY` when the
  courier goes out.
- A failed attempt (receiver out, refused, postponed) sends it back to **`IN_TRANSIT`** with
  `issue` set, as before. The next trip out is `OUT_FOR_DELIVERY` again. So one parcel can go
  `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `DELIVERED`.
- Return pickups never show it (their courier is bringing the parcel to the merchant), nor does a
  shipment already `RETURNING`.

Everywhere a status shows needs the new value:

- **Shipments list tabs and filter.** It is a "still with the carrier" status. If your "Currently
  shipping" tab is `?status=IN_TRANSIT`, make it `?status=IN_TRANSIT&status=OUT_FOR_DELIVERY` (the
  parameter repeats), or give it a tab of its own.
- **Status counts** (`GET /api/shipments/counts`): the map gains an `"OUT_FOR_DELIVERY": n` key.
- **Badges/colours** on the shipments list, the shipment page and the order page.
- **Cancel:** like `IN_TRANSIT`, not cancellable (`409 shipment.notCancellable`). Hide the button.
- **Timeline:** entries can now carry `"state": "OUT_FOR_DELIVERY"`. Label it like the status.

Carriers that report it: Bosta, every Accurate-platform carrier, J&T, Speedaf, Mega Technology
carriers, Mylerz, QP Express, Turbo, Wavex. Wingezz doesn't, so its parcels go straight from
`IN_TRANSIT` to `DELIVERED`.

## §2 `outForDeliveryAt` on a shipment

`ShipmentResponse` (list rows, `GET /api/shipments/{id}`, booking answers) gains:

```json
"pickedUpAt": "2026-12-05T08:40:00Z",
"outForDeliveryAt": "2026-12-05T09:15:00Z",
"deliveredAt": null,
```

When a courier **last** went out with it; each trip moves it, and it stays set after a failed
attempt. `null` until the first trip.

## §3 Public tracking page: a 4-step bar

`GET /api/public/track/{code}` → `steps` now has a step between `PICKED_UP` and the end:

```json
"steps": [
  { "step": "BOOKED",           "at": "2026-12-05T07:10:00Z" },
  { "step": "PICKED_UP",        "at": "2026-12-05T08:40:00Z" },
  { "step": "OUT_FOR_DELIVERY", "at": "2026-12-05T09:15:00Z" },
  { "step": "DELIVERED",        "at": null }
]
```

- **4 steps** when the bar ends at the customer: a delivery (`DELIVERED`) or an exchange
  (`SWAPPED`).
- **3 steps, as before,** when it ends `RETURNED`: a return pickup, or a delivery/exchange that
  turned back.
- Draw the steps the array gives you; don't assume a count.

| `step` | English | Arabic |
| --- | --- | --- |
| `OUT_FOR_DELIVERY` | Out for delivery | خرجت للتوصيل |

Status headline for the page:

| `status` | English | Arabic |
| --- | --- | --- |
| `OUT_FOR_DELIVERY` | Out for delivery today | الشحنة مع المندوب في الطريق إليك |

## §4 New notification topic

| `topic` | When | In app by default | Email by default |
| --- | --- | --- | --- |
| `SHIPMENT_OUT_FOR_DELIVERY` | a courier went out to the receiver with it (each trip once) | ✓ | — |

It comes back in `GET /api/notification-preferences` with the others; add it to the preferences
screen (label: "Out for delivery" / "خرجت للتوصيل"). The inbox row's title and body arrive
localised, as for every topic.
