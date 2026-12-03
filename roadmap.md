# Roadmap

- [x] Add and verify browser photo compression for new uploads and a confirmation-only admin bulk optimizer (no data changes).

- [x] Backfill reconstructed audit entry for Megan Pahl's pre-trigger deletion
- [x] Add admin-only permanent purge path for paid bookings (RPC + guard bypass scoped to one booking)
- [x] Add "Permanently delete" dialog in admin bookings (typed confirm + reason, Stripe charge note)
- [x] End-to-end verification: guard still blocks plain deletes; reconciler excludes purged bookings
- [x] Answered: customer record, email history and audit snapshot survive a purge (optional customer removal deferred)

- [x] Free/Call delivery zones (all 4 copies)
- [x] Three-state delivery zones (free / $50 fee / call) + 59-ZIP list + delivery request form
- [x] Weekend promo bar + timed popup (phone/text only)
- [ ] Service-area wording — waiting on your city-by-city decisions
