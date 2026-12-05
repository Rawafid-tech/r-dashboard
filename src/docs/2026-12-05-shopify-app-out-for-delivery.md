# Out for delivery (follow-up to request 5)

5 December 2026. **Status: live on staging since 5 December 2026.**

The tracking page now shows "out for delivery", as promised in the request-5 note. It is also a
shipment status, which your app reads.

## What changes for your app

- **A new `status` value: `OUT_FOR_DELIVERY`**, on `GET /api/shipments/{id}` and in the
  `updatedSince` list. It means a courier is on the way to the customer with the parcel.
  - It comes between `IN_TRANSIT` and `DELIVERED`.
  - If a delivery attempt fails, the status goes back to `IN_TRANSIT` (with `issue` set), and to
    `OUT_FOR_DELIVERY` again on the next trip.
  - If you map our statuses to Shopify fulfilment events, map it to `out_for_delivery`, and treat
    an unknown status as "in transit" rather than failing.
- **A new field: `outForDeliveryAt`.** It is when the courier last went out. It stays set after a
  failed attempt.
- **Webhooks:** each move in or out of `OUT_FOR_DELIVERY` sends the usual `shipment.status_changed`.
  The payload has no new event type and no new fields.

## The tracking page

The bar now has 4 steps on the way to the customer: Booked, Picked up, **Out for delivery**,
Delivered. A parcel coming back still shows 3 steps, ending "Returned".
`GET /api/public/track/{code}` returns the steps in order, so a client should draw what it gets.

Every carrier we support reports it except one (Wingezz). Parcels with that carrier still go
straight from in transit to delivered.
