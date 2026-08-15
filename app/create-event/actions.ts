"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import {
    createEventSchema,
    type CreateEventInput,
} from "@/lib/validations/event"

export async function createEvent(input: CreateEventInput) {
    const supabase = await createClient()

    const { data: claims } =
        await supabase.auth.getClaims()

    const userId = claims?.claims?.sub

    if (!userId) {
        throw new Error("Unauthorized")
    }

    const parsed = createEventSchema.safeParse(input)

    if (!parsed.success) {
        return {
            success: false,
            error: "Please check the form.",
        }
    }

    const data = parsed.data

    const { data: event, error } = await supabase
        .from("events")
        .insert({
            host_id: userId,

            category_id: data.categoryId,

            title: data.title,
            short_description:
                data.shortDescription || null,
            description:
                data.description || null,

            cover_image:
                data.coverImage || null,

            event_type: data.eventType,
            registration_mode: data.registrationMode,

            mode: data.mode,

            is_paid: data.isPaid,
            price: data.isPaid ? data.price : 0,
            currency: data.currency,

            registration_deadline:
                data.registrationDeadline || null,

            max_attendees:
                data.maxAttendees,

            organizer_name:
                data.organizerName || null,

            contact_email:
                data.contactEmail || null,

            contact_phone:
                data.contactPhone || null,

            tags: data.tags,

            status: "draft",
        })
        .select("id, slug")
        .single()

    if (error) {
        console.error(error)

        return {
            success: false,
            error: error.message,
        }
    }

    const { error: daysError } = await supabase
        .from("event_days")
        .insert(
            data.days.map((day) => ({
                event_id: event.id,

                day_number: day.dayNumber,

                title: day.title || null,
                description: day.description || null,

                agenda: day.agenda,

                starts_at: day.startsAt,
                ends_at: day.endsAt,

                venue_name: day.venueName || null,
                address: day.address || null,

                city: day.city || null,
                state: day.state || null,
                country: day.country || null,

                latitude: day.latitude ?? null,
                longitude: day.longitude ?? null,

                meeting_link: day.meetingLink || null,

                max_attendees: day.maxAttendees ?? null,

                status: "scheduled",
            })),
        );

    if (daysError) {
        console.error(daysError)

        // Clean up the parent event if day creation fails.
        await supabase
            .from("events")
            .delete()
            .eq("id", event.id)

        return {
            success: false,
            error: daysError.message,
        }
    }

    revalidatePath("/events")
    revalidatePath("/dashboard/events")

    redirect(`/dashboard/events/${event.id}/edit`)
}