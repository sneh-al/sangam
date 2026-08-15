# Production-Ready Supabase Database Design

This file documents the complete production database schema for the Event Discovery and Community Platform.

The complete executable SQL script is located in [`database.sql`](file:///d:/myprojects/New%20folder%20%282%29/with-supabase-app/database.sql).

---

## 🏛 Schema Architecture Summary

### 1. Tables & Relationships
- **`profiles`**: FK to `auth.users(id)`. Profile metadata automatically created via trigger on signup.
- **`categories`**: Taxonomy lookup table pre-seeded with 15 standard event categories.
- **`events`**: Event-level metadata (type, mode, registration deadline, capacity, pricing, tags, aggregate registration and interest counters).
- **`event_days`**: Agenda, location, meeting link, and gallery images per day for single/multi-day events.
- **`event_interests`**: Interest tracking for public gatherings (`event_type = 'public_gathering'`).
- **`event_registrations`**: Registration state & offline payment verification workflow for `event_type = 'registration_required'`.
- **`registration_days`**: Mapping for selected event day registrations when `registration_mode = 'selected_days'`.
- **`saved_events`**: User bookmarks/saved events list.
- **`event_updates`**: Host announcement logs.
- **`event_checkins`**: Full-event and day-wise attendance check-in logs.
- **`event_reports`**: User content moderation reports.
- **`notifications`**: User in-app notifications.

---

## 🔒 Supabase Security & RLS Compliance

- All 12 tables have **Row Level Security (RLS)** enabled.
- Target roles are explicitly declared with `TO authenticated` and `TO anon` (no deprecated `auth.role()`).
- `auth.uid()` references are wrapped in `(SELECT auth.uid())` for query plan caching.
- `UPDATE` policies enforce both `USING` and `WITH CHECK` clauses.
- Analytical SQL views are created with `WITH (security_invoker = true)`.
