-- ============================================================================
-- PRODUCTION-READY SUPABASE POSTGRESQL DATABASE SCHEMA
-- Modern Event Discovery & Community Platform
-- ============================================================================
-- Architecture & Best Practices:
-- 1. UUID Primary Keys (gen_random_uuid())
-- 2. 3NF Normalized Schema with Referential Integrity
-- 3. Automatic Timestamps (created_at, updated_at) via Triggers
-- 4. Supabase RLS Policies using (SELECT auth.uid()) & Explicit Role Targets
-- 5. Views with WITH (security_invoker = true)
-- 6. Trigger-driven Aggregates (registration_count, interest_count, date sync)
-- 7. High-Performance B-Tree & Trigram (GIN) Indexes
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. EXTENSIONS
-- ----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ----------------------------------------------------------------------------
-- 2. ENUM TYPES
-- ----------------------------------------------------------------------------
CREATE TYPE public.event_type AS ENUM (
    'public_gathering',
    'registration_required'
);
COMMENT ON TYPE public.event_type IS 'Distinguishes open public gatherings (interest-based) from registration-required events.';

CREATE TYPE public.registration_mode AS ENUM (
    'full_event',
    'selected_days'
);
COMMENT ON TYPE public.registration_mode IS 'Determines whether an attendee registers for all event days or specific selected days.';

CREATE TYPE public.event_mode AS ENUM (
    'offline',
    'online',
    'hybrid'
);
COMMENT ON TYPE public.event_mode IS 'Physical location vs online streaming venue mode.';

CREATE TYPE public.event_status AS ENUM (
    'draft',
    'published',
    'cancelled',
    'completed'
);
COMMENT ON TYPE public.event_status IS 'Lifecycle status of an event.';

CREATE TYPE public.day_status AS ENUM (
    'scheduled',
    'completed',
    'cancelled'
);
COMMENT ON TYPE public.day_status IS 'Status for individual event days.';

CREATE TYPE public.registration_status AS ENUM (
    'registered',
    'cancelled',
    'attended',
    'no_show',
    'waitlisted'
);
COMMENT ON TYPE public.registration_status IS 'Attendee registration lifecycle state.';

CREATE TYPE public.payment_status AS ENUM (
    'pending',
    'paid',
    'rejected',
    'refunded'
);
COMMENT ON TYPE public.payment_status IS 'Offline or external payment processing status.';

CREATE TYPE public.report_status AS ENUM (
    'pending',
    'reviewed',
    'resolved',
    'dismissed'
);
COMMENT ON TYPE public.report_status IS 'Moderation status for reported events.';

CREATE TYPE public.notification_type AS ENUM (
    'registration_successful',
    'payment_verified',
    'payment_rejected',
    'event_reminder',
    'venue_changed',
    'host_announcement',
    'event_cancelled'
);
COMMENT ON TYPE public.notification_type IS 'Categories of in-app user notifications.';

-- ----------------------------------------------------------------------------
-- 3. UTILITY & HELPER FUNCTIONS
-- ----------------------------------------------------------------------------

-- Helper 3.1: Updated At Trigger Function
CREATE OR REPLACE FUNCTION public.update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

COMMENT ON FUNCTION public.update_timestamp_column() IS 'Sets updated_at to current timestamp on record updates.';

-- Helper 3.2: URL Slug Generator Function
CREATE OR REPLACE FUNCTION public.slugify(v_text TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN lower(
        regexp_replace(
            regexp_replace(
                v_text,
                '[^a-zA-Z0-9\s-]', '', 'g'
            ),
            '\s+', '-', 'g'
        )
    );
END;
$$ LANGUAGE plpgsql IMMUTABLE STRICT SECURITY INVOKER;

COMMENT ON FUNCTION public.slugify(TEXT) IS 'Converts string into clean URL slug format.';

-- ----------------------------------------------------------------------------
-- 4. TABLES & CONSTRAINTS
-- ----------------------------------------------------------------------------

-- Table 4.1: Profiles
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE CHECK (username IS NULL OR (char_length(username) >= 3 AND username ~* '^[a-zA-Z0-9_-]+$')),
    first_name TEXT,
    last_name TEXT,
    email TEXT NOT NULL UNIQUE CHECK (email ~* '^[A-Za-z0-9._%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}$'),
    avatar_url TEXT,
    gender TEXT,
    birthday DATE CHECK (birthday IS NULL OR birthday <= CURRENT_DATE),
    bio TEXT,
    phone TEXT,
    city TEXT,
    state TEXT,
    country TEXT,
    latitude DOUBLE PRECISION CHECK (latitude IS NULL OR (latitude BETWEEN -90 AND 90)),
    longitude DOUBLE PRECISION CHECK (longitude IS NULL OR (longitude BETWEEN -180 AND 180)),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.profiles IS 'User profiles extending auth.users with demographic and geographic metadata.';
COMMENT ON COLUMN public.profiles.id IS 'Primary key referencing auth.users.id.';
COMMENT ON COLUMN public.profiles.username IS 'Unique handle for public profile URL.';
COMMENT ON COLUMN public.profiles.email IS 'User email synchronized with Supabase Auth.';

-- Table 4.2: Categories
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE CHECK (char_length(name) >= 2),
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT,
    color TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.categories IS 'Taxonomy categories for organizing public events.';
COMMENT ON COLUMN public.categories.name IS 'Display name of category.';
COMMENT ON COLUMN public.categories.slug IS 'URL slug for category filtering.';

-- Table 4.3: Events
CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    title TEXT NOT NULL CHECK (char_length(title) >= 3),
    slug TEXT NOT NULL UNIQUE,
    short_description TEXT CHECK (short_description IS NULL OR char_length(short_description) <= 300),
    description TEXT,
    cover_image TEXT,
    event_type public.event_type NOT NULL DEFAULT 'public_gathering',
    registration_mode public.registration_mode NOT NULL DEFAULT 'full_event',
    mode public.event_mode NOT NULL DEFAULT 'offline',
    status public.event_status NOT NULL DEFAULT 'draft',
    is_paid BOOLEAN NOT NULL DEFAULT false,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (price >= 0),
    currency TEXT NOT NULL DEFAULT 'USD' CHECK (char_length(currency) = 3),
    registration_deadline TIMESTAMPTZ,
    max_attendees INTEGER CHECK (max_attendees IS NULL OR max_attendees > 0),
    registration_count INTEGER NOT NULL DEFAULT 0 CHECK (registration_count >= 0),
    interest_count INTEGER NOT NULL DEFAULT 0 CHECK (interest_count >= 0),
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ,
    timezone TEXT NOT NULL DEFAULT 'UTC',
    organizer_name TEXT,
    contact_email TEXT CHECK (contact_email IS NULL OR contact_email ~* '^[A-Za-z0-9._%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}$'),
    contact_phone TEXT,
    tags TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_event_dates CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at >= starts_at),
    CONSTRAINT chk_event_price CHECK ((is_paid = false AND price = 0) OR (is_paid = true))
);

COMMENT ON TABLE public.events IS 'Master event record containing global settings and aggregate stats.';
COMMENT ON COLUMN public.events.host_id IS 'Host user profile ID.';
COMMENT ON COLUMN public.events.slug IS 'Auto-generated unique event slug.';
COMMENT ON COLUMN public.events.starts_at IS 'Auto-calculated earliest start time from event_days.';
COMMENT ON COLUMN public.events.ends_at IS 'Auto-calculated latest end time from event_days.';

-- Table 4.4: Event Days
CREATE TABLE public.event_days (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL CHECK (day_number > 0),
    title TEXT,
    description TEXT,
    agenda JSONB DEFAULT '[]'::jsonb,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    venue_name TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    country TEXT,
    latitude DOUBLE PRECISION CHECK (latitude IS NULL OR (latitude BETWEEN -90 AND 90)),
    longitude DOUBLE PRECISION CHECK (longitude IS NULL OR (longitude BETWEEN -180 AND 180)),
    meeting_link TEXT,
    cover_image TEXT,
    gallery_images TEXT[] NOT NULL DEFAULT '{}',
    max_attendees INTEGER CHECK (max_attendees IS NULL OR max_attendees > 0),
    status public.day_status NOT NULL DEFAULT 'scheduled',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_event_day_number UNIQUE (event_id, day_number),
    CONSTRAINT chk_day_dates CHECK (ends_at >= starts_at)
);

COMMENT ON TABLE public.event_days IS 'Detailed day schedules, venues, and media for multi-day or single-day events.';

-- Table 4.5: Event Interests
CREATE TABLE public.event_interests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_user_event_interest UNIQUE (event_id, user_id)
);

COMMENT ON TABLE public.event_interests IS 'Tracks interested users for Public Gathering events.';

-- Table 4.6: Event Registrations
CREATE TABLE public.event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status public.registration_status NOT NULL DEFAULT 'registered',
    payment_required BOOLEAN NOT NULL DEFAULT false,
    payment_status public.payment_status NOT NULL DEFAULT 'pending',
    payment_method TEXT,
    payment_reference TEXT,
    payment_verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    payment_verified_at TIMESTAMPTZ,
    payment_notes TEXT,
    checked_in_at TIMESTAMPTZ,
    notes TEXT,
    registered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_user_event_registration UNIQUE (event_id, user_id)
);

COMMENT ON TABLE public.event_registrations IS 'Attendee registration and offline payment verification record.';

-- Table 4.7: Registration Days
CREATE TABLE public.registration_days (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL REFERENCES public.event_registrations(id) ON DELETE CASCADE,
    event_day_id UUID NOT NULL REFERENCES public.event_days(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_registration_event_day UNIQUE (registration_id, event_day_id)
);

COMMENT ON TABLE public.registration_days IS 'Mapping of attendee registrations to specific selected event days.';

-- Table 4.8: Saved Events
CREATE TABLE public.saved_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_user_saved_event UNIQUE (user_id, event_id)
);

COMMENT ON TABLE public.saved_events IS 'User bookmarked events.';

-- Table 4.9: Event Updates
CREATE TABLE public.event_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    title TEXT NOT NULL CHECK (char_length(title) >= 3),
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.event_updates IS 'Host announcements sent to event attendees.';

-- Table 4.10: Event Check-ins
CREATE TABLE public.event_checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL REFERENCES public.event_registrations(id) ON DELETE CASCADE,
    event_day_id UUID REFERENCES public.event_days(id) ON DELETE CASCADE,
    checked_in_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    checked_in_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    notes TEXT
);

COMMENT ON TABLE public.event_checkins IS 'Logs event attendance check-ins by hosts.';

-- Table 4.11: Event Reports
CREATE TABLE public.event_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reason TEXT NOT NULL CHECK (char_length(reason) >= 3),
    description TEXT,
    status public.report_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.event_reports IS 'User reports flagging inappropriate event content.';

-- Table 4.12: Notifications
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    type public.notification_type NOT NULL,
    reference_id UUID,
    is_read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.notifications IS 'In-app user notification items.';

-- ----------------------------------------------------------------------------
-- 5. INDEXES FOR PERFORMANCE
-- ----------------------------------------------------------------------------

-- 5.1 Foreign Key Indexes
CREATE INDEX idx_events_host_id ON public.events(host_id);
CREATE INDEX idx_events_category_id ON public.events(category_id);
CREATE INDEX idx_event_days_event_id ON public.event_days(event_id);
CREATE INDEX idx_event_interests_event_id ON public.event_interests(event_id);
CREATE INDEX idx_event_interests_user_id ON public.event_interests(user_id);
CREATE INDEX idx_event_registrations_event_id ON public.event_registrations(event_id);
CREATE INDEX idx_event_registrations_user_id ON public.event_registrations(user_id);
CREATE INDEX idx_registration_days_reg_id ON public.registration_days(registration_id);
CREATE INDEX idx_registration_days_day_id ON public.registration_days(event_day_id);
CREATE INDEX idx_saved_events_user_id ON public.saved_events(user_id);
CREATE INDEX idx_saved_events_event_id ON public.saved_events(event_id);
CREATE INDEX idx_event_updates_event_id ON public.event_updates(event_id);
CREATE INDEX idx_event_checkins_reg_id ON public.event_checkins(registration_id);
CREATE INDEX idx_event_checkins_day_id ON public.event_checkins(event_day_id);
CREATE INDEX idx_event_reports_event_id ON public.event_reports(event_id);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);

-- 5.2 Compound & Partial Indexes
CREATE INDEX idx_events_status_starts ON public.events(status, starts_at DESC);
CREATE INDEX idx_events_category_status ON public.events(category_id, status) WHERE status = 'published';
CREATE INDEX idx_event_days_location ON public.event_days(city, state, country);
CREATE INDEX idx_event_days_starts ON public.event_days(starts_at ASC);
CREATE INDEX idx_registrations_active ON public.event_registrations(event_id, status) WHERE status = 'registered';
CREATE INDEX idx_notifications_unread ON public.notifications(user_id) WHERE is_read = false;

-- 5.3 Trigram GIN Search Indexes
CREATE INDEX idx_events_title_trgm ON public.events USING gin (title gin_trgm_ops);
CREATE INDEX idx_events_short_desc_trgm ON public.events USING gin (short_description gin_trgm_ops);

-- ----------------------------------------------------------------------------
-- 6. TRIGGERS AND BUSINESS LOGIC FUNCTIONS
-- ----------------------------------------------------------------------------

-- Trigger 6.1: Automatic updated_at timestamps
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_timestamp_column();
CREATE TRIGGER trg_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.update_timestamp_column();
CREATE TRIGGER trg_event_days_updated_at BEFORE UPDATE ON public.event_days FOR EACH ROW EXECUTE FUNCTION public.update_timestamp_column();
CREATE TRIGGER trg_event_registrations_updated_at BEFORE UPDATE ON public.event_registrations FOR EACH ROW EXECUTE FUNCTION public.update_timestamp_column();

-- Trigger Function 6.2: Auto-Create Profile on Supabase Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, first_name, last_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'first_name', NEW.raw_user_meta_data->>'name', ''),
        COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

COMMENT ON FUNCTION public.handle_new_user() IS 'Auto-creates a public.profile entry when a user registers in auth.users.';

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger Function 6.3: Auto-Generate Event Slug
CREATE OR REPLACE FUNCTION public.trg_generate_event_slug()
RETURNS TRIGGER AS $$
DECLARE
    v_base_slug TEXT;
    v_slug TEXT;
    v_counter INTEGER := 1;
BEGIN
    IF NEW.slug IS NULL OR NEW.slug = '' OR (TG_OP = 'UPDATE' AND NEW.title <> OLD.title) THEN
        v_base_slug := public.slugify(NEW.title);
        IF v_base_slug IS NULL OR v_base_slug = '' THEN
            v_base_slug := 'event';
        END IF;
        
        v_slug := v_base_slug;
        WHILE EXISTS (SELECT 1 FROM public.events WHERE slug = v_slug AND id <> NEW.id) LOOP
            v_counter := v_counter + 1;
            v_slug := v_base_slug || '-' || v_counter;
        END LOOP;
        
        NEW.slug := v_slug;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

COMMENT ON FUNCTION public.trg_generate_event_slug() IS 'Generates unique URL slug from title before insert/update.';

CREATE TRIGGER trg_events_slug
    BEFORE INSERT OR UPDATE OF title ON public.events
    FOR EACH ROW EXECUTE FUNCTION public.trg_generate_event_slug();

-- Trigger Function 6.4: Synchronize Event duration from event_days
CREATE OR REPLACE FUNCTION public.sync_event_duration()
RETURNS TRIGGER AS $$
DECLARE
    v_target_event_id UUID;
    v_earliest TIMESTAMPTZ;
    v_latest TIMESTAMPTZ;
BEGIN
    v_target_event_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.event_id ELSE NEW.event_id END;

    SELECT MIN(starts_at), MAX(ends_at)
    INTO v_earliest, v_latest
    FROM public.event_days
    WHERE event_id = v_target_event_id;

    UPDATE public.events
    SET starts_at = v_earliest,
        ends_at = v_latest
    WHERE id = v_target_event_id;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

COMMENT ON FUNCTION public.sync_event_duration() IS 'Calculates overall event starts_at and ends_at from event_days.';

CREATE TRIGGER trg_event_days_sync_duration
    AFTER INSERT OR UPDATE OF starts_at, ends_at OR DELETE ON public.event_days
    FOR EACH ROW EXECUTE FUNCTION public.sync_event_duration();

-- Trigger Function 6.5: Maintain interest_count
CREATE OR REPLACE FUNCTION public.sync_event_interest_count()
RETURNS TRIGGER AS $$
DECLARE
    v_target_event_id UUID;
BEGIN
    v_target_event_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.event_id ELSE NEW.event_id END;

    UPDATE public.events
    SET interest_count = (
        SELECT COUNT(*)
        FROM public.event_interests
        WHERE event_id = v_target_event_id
    )
    WHERE id = v_target_event_id;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

COMMENT ON FUNCTION public.sync_event_interest_count() IS 'Maintains interest_count aggregate on events.';

CREATE TRIGGER trg_event_interests_counter
    AFTER INSERT OR DELETE ON public.event_interests
    FOR EACH ROW EXECUTE FUNCTION public.sync_event_interest_count();

-- Trigger Function 6.6: Maintain registration_count
CREATE OR REPLACE FUNCTION public.sync_event_registration_count()
RETURNS TRIGGER AS $$
DECLARE
    v_target_event_id UUID;
BEGIN
    v_target_event_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.event_id ELSE NEW.event_id END;

    UPDATE public.events
    SET registration_count = (
        SELECT COUNT(*)
        FROM public.event_registrations
        WHERE event_id = v_target_event_id AND status = 'registered'
    )
    WHERE id = v_target_event_id;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

COMMENT ON FUNCTION public.sync_event_registration_count() IS 'Maintains registration_count aggregate on events.';

CREATE TRIGGER trg_event_registrations_counter
    AFTER INSERT OR UPDATE OF status OR DELETE ON public.event_registrations
    FOR EACH ROW EXECUTE FUNCTION public.sync_event_registration_count();

-- Trigger Function 6.7: Registration Validation & Payment Auto-Initialization
CREATE OR REPLACE FUNCTION public.validate_and_initialize_registration()
RETURNS TRIGGER AS $$
DECLARE
    v_event public.events%ROWTYPE;
BEGIN
    SELECT * INTO v_event FROM public.events WHERE id = NEW.event_id;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Event not found.';
    END IF;

    IF v_event.event_type = 'public_gathering' THEN
        RAISE EXCEPTION 'Registrations are not allowed for public gatherings. Express interest instead.';
    END IF;

    IF v_event.status <> 'published' THEN
        RAISE EXCEPTION 'Cannot register for an unpublished or cancelled event.';
    END IF;

    IF v_event.registration_deadline IS NOT NULL AND now() > v_event.registration_deadline THEN
        RAISE EXCEPTION 'Registration deadline for this event has passed.';
    END IF;

    IF v_event.max_attendees IS NOT NULL AND v_event.registration_count >= v_event.max_attendees THEN
        NEW.status := 'waitlisted';
    END IF;

    IF v_event.is_paid = false THEN
        NEW.payment_required := false;
        NEW.payment_status := 'paid';
    ELSE
        NEW.payment_required := true;
        IF NEW.payment_status IS NULL OR NEW.payment_status = 'paid' THEN
            NEW.payment_status := 'pending';
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

COMMENT ON FUNCTION public.validate_and_initialize_registration() IS 'Validates capacity, deadline, and initializes offline payment state.';

CREATE TRIGGER trg_event_registrations_validate
    BEFORE INSERT ON public.event_registrations
    FOR EACH ROW EXECUTE FUNCTION public.validate_and_initialize_registration();

-- Trigger Function 6.8: Validate selected registration days
CREATE OR REPLACE FUNCTION public.validate_registration_day()
RETURNS TRIGGER AS $$
DECLARE
    v_event_id UUID;
    v_day_event_id UUID;
    v_day_max INTEGER;
    v_day_count INTEGER;
BEGIN
    SELECT event_id INTO v_event_id FROM public.event_registrations WHERE id = NEW.registration_id;
    SELECT event_id, max_attendees INTO v_day_event_id, v_day_max FROM public.event_days WHERE id = NEW.event_day_id;

    IF v_event_id <> v_day_event_id THEN
        RAISE EXCEPTION 'Selected event day does not belong to the registered event.';
    END IF;

    IF v_day_max IS NOT NULL THEN
        SELECT COUNT(*) INTO v_day_count FROM public.registration_days WHERE event_day_id = NEW.event_day_id;
        IF v_day_count >= v_day_max THEN
            RAISE EXCEPTION 'Selected event day has reached maximum capacity.';
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

COMMENT ON FUNCTION public.validate_registration_day() IS 'Validates day selection matching and capacity limits.';

CREATE TRIGGER trg_registration_days_validate
    BEFORE INSERT ON public.registration_days
    FOR EACH ROW EXECUTE FUNCTION public.validate_registration_day();

-- Trigger Function 6.9: Auto mark event as completed
CREATE OR REPLACE FUNCTION public.auto_complete_event_status()
RETURNS TRIGGER AS $$
DECLARE
    v_incomplete_days INTEGER;
BEGIN
    IF NEW.status = 'completed' THEN
        SELECT COUNT(*) INTO v_incomplete_days
        FROM public.event_days
        WHERE event_id = NEW.event_id AND status <> 'completed';

        IF v_incomplete_days = 0 THEN
            UPDATE public.events
            SET status = 'completed'
            WHERE id = NEW.event_id AND status <> 'completed';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

COMMENT ON FUNCTION public.auto_complete_event_status() IS 'Updates parent event status to completed when all days complete.';

CREATE TRIGGER trg_event_days_auto_complete
    AFTER UPDATE OF status ON public.event_days
    FOR EACH ROW EXECUTE FUNCTION public.auto_complete_event_status();

-- ----------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 7.1 Profiles
CREATE POLICY "Public profiles are readable by everyone"
    ON public.profiles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = id) WITH CHECK ((SELECT auth.uid()) = id);
CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = id);

-- 7.2 Categories
CREATE POLICY "Categories readable by everyone"
    ON public.categories FOR SELECT TO anon, authenticated USING (true);

-- 7.3 Events
CREATE POLICY "Published events readable by everyone, drafts by host"
    ON public.events FOR SELECT TO anon, authenticated USING (status = 'published' OR (SELECT auth.uid()) = host_id);
CREATE POLICY "Hosts can create events"
    ON public.events FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = host_id);
CREATE POLICY "Hosts can update their own events"
    ON public.events FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = host_id) WITH CHECK ((SELECT auth.uid()) = host_id);
CREATE POLICY "Hosts can delete their own events"
    ON public.events FOR DELETE TO authenticated USING ((SELECT auth.uid()) = host_id);

-- 7.4 Event Days
CREATE POLICY "Event days of published events readable by everyone"
    ON public.event_days FOR SELECT TO anon, authenticated
    USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_days.event_id AND (e.status = 'published' OR e.host_id = (SELECT auth.uid()))));
CREATE POLICY "Hosts can manage event days"
    ON public.event_days FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_days.event_id AND e.host_id = (SELECT auth.uid())))
    WITH CHECK (EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_days.event_id AND e.host_id = (SELECT auth.uid())));

-- 7.5 Event Interests
CREATE POLICY "Public gathering interests readable by everyone"
    ON public.event_interests FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users can manage their own interest"
    ON public.event_interests FOR ALL TO authenticated
    USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

-- 7.6 Event Registrations
CREATE POLICY "Attendees and hosts can view registrations"
    ON public.event_registrations FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_registrations.event_id AND e.host_id = (SELECT auth.uid())));
CREATE POLICY "Users can register themselves"
    ON public.event_registrations FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Attendees can update/cancel their registration"
    ON public.event_registrations FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Hosts can update registration verification fields"
    ON public.event_registrations FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_registrations.event_id AND e.host_id = (SELECT auth.uid())))
    WITH CHECK (EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_registrations.event_id AND e.host_id = (SELECT auth.uid())));

-- 7.7 Registration Days
CREATE POLICY "Attendees and hosts can view selected registration days"
    ON public.registration_days FOR SELECT TO authenticated
    USING (EXISTS (SELECT 1 FROM public.event_registrations r JOIN public.events e ON e.id = r.event_id WHERE r.id = registration_days.registration_id AND (r.user_id = (SELECT auth.uid()) OR e.host_id = (SELECT auth.uid()))));
CREATE POLICY "Users manage registration days"
    ON public.registration_days FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.event_registrations r WHERE r.id = registration_days.registration_id AND r.user_id = (SELECT auth.uid())))
    WITH CHECK (EXISTS (SELECT 1 FROM public.event_registrations r WHERE r.id = registration_days.registration_id AND r.user_id = (SELECT auth.uid())));

-- 7.8 Saved Events
CREATE POLICY "Users manage saved events"
    ON public.saved_events FOR ALL TO authenticated
    USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

-- 7.9 Event Updates
CREATE POLICY "Everyone reads updates for published events"
    ON public.event_updates FOR SELECT TO anon, authenticated
    USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_updates.event_id AND (e.status = 'published' OR e.host_id = (SELECT auth.uid()))));
CREATE POLICY "Hosts can create event updates"
    ON public.event_updates FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_updates.event_id AND e.host_id = (SELECT auth.uid())));

-- 7.10 Event Checkins
CREATE POLICY "Attendees and hosts can view checkins"
    ON public.event_checkins FOR SELECT TO authenticated
    USING (EXISTS (SELECT 1 FROM public.event_registrations r JOIN public.events e ON e.id = r.event_id WHERE r.id = event_checkins.registration_id AND (r.user_id = (SELECT auth.uid()) OR e.host_id = (SELECT auth.uid()))));
CREATE POLICY "Hosts can check in attendees"
    ON public.event_checkins FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.event_registrations r JOIN public.events e ON e.id = r.event_id WHERE r.id = event_checkins.registration_id AND e.host_id = (SELECT auth.uid())));

-- 7.11 Event Reports
CREATE POLICY "Users submit and view own reports"
    ON public.event_reports FOR ALL TO authenticated
    USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

-- 7.12 Notifications
CREATE POLICY "Users manage notifications"
    ON public.notifications FOR ALL TO authenticated
    USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 8. VIEWS (WITH security_invoker = true)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE VIEW public.upcoming_events_view WITH (security_invoker = true) AS
SELECT e.id, e.title, e.slug, e.short_description, e.cover_image, e.event_type, e.mode, e.is_paid, e.price, e.currency, e.starts_at, e.ends_at, c.name AS category_name, p.first_name || ' ' || p.last_name AS host_name
FROM public.events e JOIN public.categories c ON c.id = e.category_id JOIN public.profiles p ON p.id = e.host_id
WHERE e.status = 'published' AND e.ends_at >= now() ORDER BY e.starts_at ASC;

CREATE OR REPLACE VIEW public.nearby_events_view WITH (security_invoker = true) AS
SELECT e.id AS event_id, e.title, e.slug, e.cover_image, e.starts_at, d.venue_name, d.city, d.state, d.country, d.latitude, d.longitude
FROM public.events e JOIN public.event_days d ON d.event_id = e.id AND d.day_number = 1
WHERE e.status = 'published' AND e.mode IN ('offline', 'hybrid');

CREATE OR REPLACE VIEW public.popular_events_view WITH (security_invoker = true) AS
SELECT e.id, e.title, e.slug, e.cover_image, e.event_type, e.registration_count, e.interest_count, (e.registration_count + e.interest_count) AS total_engagement, c.name AS category_name
FROM public.events e JOIN public.categories c ON c.id = e.category_id
WHERE e.status = 'published' ORDER BY total_engagement DESC;

CREATE OR REPLACE VIEW public.trending_events_view WITH (security_invoker = true) AS
SELECT e.id, e.title, e.slug, e.cover_image, e.registration_count, e.interest_count, e.created_at, e.starts_at
FROM public.events e WHERE e.status = 'published' AND e.starts_at >= now() AND e.created_at >= (now() - INTERVAL '30 days')
ORDER BY (e.registration_count * 2 + e.interest_count) DESC;

CREATE OR REPLACE VIEW public.public_gatherings_view WITH (security_invoker = true) AS
SELECT e.*, c.name AS category_name FROM public.events e JOIN public.categories c ON c.id = e.category_id WHERE e.event_type = 'public_gathering' AND e.status = 'published';

CREATE OR REPLACE VIEW public.registration_required_events_view WITH (security_invoker = true) AS
SELECT e.*, c.name AS category_name FROM public.events e JOIN public.categories c ON c.id = e.category_id WHERE e.event_type = 'registration_required' AND e.status = 'published';

CREATE OR REPLACE VIEW public.multi_day_events_view WITH (security_invoker = true) AS
SELECT e.id AS event_id, e.title, e.slug, e.registration_mode, COUNT(d.id) AS total_days, MIN(d.starts_at) AS first_day_start, MAX(d.ends_at) AS last_day_end
FROM public.events e JOIN public.event_days d ON d.event_id = e.id WHERE e.status = 'published' GROUP BY e.id, e.title, e.slug, e.registration_mode HAVING COUNT(d.id) > 1;

CREATE OR REPLACE VIEW public.user_dashboard_view WITH (security_invoker = true) AS
SELECT p.id AS user_id,
    (SELECT COUNT(*) FROM public.event_registrations r WHERE r.user_id = p.id AND r.status = 'registered') AS active_registrations,
    (SELECT COUNT(*) FROM public.event_interests i WHERE i.user_id = p.id) AS interested_events_count,
    (SELECT COUNT(*) FROM public.saved_events s WHERE s.user_id = p.id) AS saved_events_count,
    (SELECT COUNT(*) FROM public.events e WHERE e.host_id = p.id) AS created_events_count
FROM public.profiles p;

CREATE OR REPLACE VIEW public.host_dashboard_view WITH (security_invoker = true) AS
SELECT e.host_id, COUNT(DISTINCT e.id) AS total_events_created, SUM(e.registration_count) AS total_registrations, SUM(e.interest_count) AS total_interests, SUM(CASE WHEN e.is_paid THEN e.registration_count * e.price ELSE 0 END) AS potential_revenue
FROM public.events e GROUP BY e.host_id;

-- ----------------------------------------------------------------------------
-- 9. PERMISSIONS & DATA API GRANTS
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 10. SEED DATA FOR CATEGORIES
-- ----------------------------------------------------------------------------
INSERT INTO public.categories (name, slug, description, icon, color) VALUES

('Community', 'community', 'Public gatherings, neighborhood meetups, and local civic events.', 'users', '#3B82F6'),
('Music', 'music', 'Concerts, live gigs, jams, and musical performances.', 'music', '#EC4899'),
('Sports', 'sports', 'Tournaments, marathons, matches, and sports activities.', 'activity', '#10B981'),
('Education', 'education', 'Lectures, seminars, academic sessions, and educational expos.', 'book-open', '#8B5CF6'),
('Workshop', 'workshop', 'Hands-on skill building, creative, and technical workshops.', 'tool', '#F59E0B'),
('Business', 'business', 'Networking, startup pitches, career fairs, and corporate summits.', 'briefcase', '#6366F1'),
('NGO', 'ngo', 'Charity drives, volunteering, social causes, and awareness campaigns.', 'heart', '#EF4444'),
('Blood Donation', 'blood-donation', 'Life-saving blood donation drives and health camps.', 'droplet', '#DC2626'),
('Cultural', 'cultural', 'Festivals, heritage walks, art exhibitions, and traditional meets.', 'globe', '#D97706'),
('Religious', 'religious', 'Spiritual discourses, prayer meetings, and festive celebrations.', 'sun', '#EAB308'),
('Technology', 'technology', 'Hackathons, developer conferences, AI summits, and tech talks.', 'cpu', '#06B6D4'),
('Health', 'health', 'Medical camps, health checkups, and wellness talks.', 'plus-square', '#14B8A6'),
('Fitness', 'fitness', 'Yoga days, crossfit sessions, outdoor workouts, and cycling drives.', 'zap', '#84CC16'),
('Food', 'food', 'Food festivals, cooking masterclasses, and tasting events.', 'coffee', '#F97316'),
('Entertainment', 'entertainment', 'Stand-up comedy, movie screenings, drama, and magic shows.', 'film', '#A855F7')
ON CONFLICT (slug) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 11. EXAMPLE QUERIES
-- ----------------------------------------------------------------------------

-- Query 1: Search Events using Trigram Index
-- SELECT * FROM public.events WHERE status = 'published' AND (title ILIKE '%tech%' OR short_description ILIKE '%tech%');

-- Query 2: Nearby Events Search (Radius <= 25 KM from Lat 12.9716, Lng 77.5946)
-- SELECT e.id, e.title, d.venue_name, d.city, (6371 * acos(cos(radians(12.9716)) * cos(radians(d.latitude)) * cos(radians(d.longitude) - radians(77.5946)) + sin(radians(12.9716)) * sin(radians(d.latitude)))) AS distance_km
-- FROM public.events e JOIN public.event_days d ON d.event_id = e.id AND d.day_number = 1
-- WHERE e.status = 'published' AND d.latitude IS NOT NULL HAVING (6371 * acos(cos(radians(12.9716)) * cos(radians(d.latitude)) * cos(radians(d.longitude) - radians(77.5946)) + sin(radians(12.9716)) * sin(radians(d.latitude)))) <= 25 ORDER BY distance_km ASC;

-- Query 3: Upcoming Events by Category
-- SELECT e.* FROM public.events e JOIN public.categories c ON c.id = e.category_id WHERE c.slug = 'music' AND e.status = 'published' AND e.starts_at >= now() ORDER BY e.starts_at ASC;

-- Query 4: Events by City
-- SELECT DISTINCT e.* FROM public.events e JOIN public.event_days d ON d.event_id = e.id WHERE lower(d.city) = 'san francisco' AND e.status = 'published';

-- Query 5: User Registered Events with Payment Details
-- SELECT r.id AS reg_id, e.title, r.status, r.payment_status FROM public.event_registrations r JOIN public.events e ON e.id = r.event_id WHERE r.user_id = '00000000-0000-0000-0000-000000000000';

-- Query 6: User Interested Events
-- SELECT e.* FROM public.event_interests i JOIN public.events e ON e.id = i.event_id WHERE i.user_id = '00000000-0000-0000-0000-000000000000';

-- Query 7: User Saved Events
-- SELECT e.* FROM public.saved_events s JOIN public.events e ON e.id = s.event_id WHERE s.user_id = '00000000-0000-0000-0000-000000000000';

-- Query 8: User Created Events (Host)
-- SELECT * FROM public.events WHERE host_id = '00000000-0000-0000-0000-000000000000';

-- Query 9: Participants of an Event
-- SELECT p.first_name, p.last_name, p.email, r.status, r.payment_status FROM public.event_registrations r JOIN public.profiles p ON p.id = r.user_id WHERE r.event_id = '00000000-0000-0000-0000-000000000000';

-- Query 10: Day-wise Registrations Count
-- SELECT d.day_number, d.title, COUNT(rd.id) AS attendee_count FROM public.event_days d LEFT JOIN public.registration_days rd ON rd.event_day_id = d.id WHERE d.event_id = '00000000-0000-0000-0000-000000000000' GROUP BY d.id, d.day_number, d.title ORDER BY d.day_number ASC;

-- Query 11: Day-wise Attendance Checkin Count
-- SELECT d.day_number, d.title, COUNT(c.id) AS checkin_count FROM public.event_days d LEFT JOIN public.event_checkins c ON c.event_day_id = d.id WHERE d.event_id = '00000000-0000-0000-0000-000000000000' GROUP BY d.id, d.day_number, d.title ORDER BY d.day_number ASC;

-- Query 12: Multi-day Event Schedule
-- SELECT day_number, title, venue_name, city, starts_at, ends_at FROM public.event_days WHERE event_id = '00000000-0000-0000-0000-000000000000' ORDER BY day_number ASC;

-- Query 13: Popular Events
-- SELECT * FROM public.popular_events_view LIMIT 10;

-- Query 14: Host Verification of Offline Payment
-- UPDATE public.event_registrations SET payment_status = 'paid', payment_verified_by = '00000000-0000-0000-0000-000000000000', payment_verified_at = now() WHERE id = '00000000-0000-0000-0000-000000000000';
