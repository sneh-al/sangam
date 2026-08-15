import { z } from "zod"

const agendaItemSchema = z.object({
    time: z.string(),
    title: z.string().min(1),
    description: z.string().optional(),
})

export const eventDaySchema = z.object({
    dayNumber: z.number().int().positive(),
    title: z.string().optional(),
    description: z.string().optional(),

    startsAt: z.string(),
    endsAt: z.string(),

    venueName: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),

    latitude: z.number().nullable(),
    longitude: z.number().nullable(),

    meetingLink: z.string().url().optional().or(z.literal("")),

    agenda: z.array(agendaItemSchema),

    maxAttendees: z.number().int().positive().nullable(),
})

export const createEventSchema = z.object({
    title: z.string().min(3).max(200),

    categoryId: z.string().uuid(),

    shortDescription: z.string().max(300).optional(),

    description: z.string().optional(),

    eventType: z.enum([
        "public_gathering",
        "registration_required",
    ]),

    registrationMode: z.enum([
        "full_event",
        "selected_days",
    ]),

    mode: z.enum([
        "offline",
        "online",
        "hybrid",
    ]),

    isPaid: z.boolean(),

    price: z.number().min(0),

    currency: z.string().length(3),

    registrationDeadline: z.string().nullable(),

    maxAttendees: z.number().int().positive().nullable(),

    organizerName: z.string().optional(),

    contactEmail: z.string().email().optional().or(z.literal("")),

    contactPhone: z.string().optional(),

    coverImage: z.string().optional(),

    tags: z.array(z.string()),

    days: z.array(eventDaySchema).min(1),
})

export type CreateEventInput = z.infer<typeof createEventSchema>