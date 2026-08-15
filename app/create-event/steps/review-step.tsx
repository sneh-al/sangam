"use client";

import { CalendarDays, Check, Clock, MapPin, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import type { EventFormData } from "../event-wizard";
import { createEvent } from "../actions";

type Props = {
  data: EventFormData;
  onBack: () => void;
};

export function ReviewStep({ data, onBack }: Props) {
  async function handleCreate() {
    await createEvent(data);
  }

  const categoryLabel = data.categoryId;

  return (
    <section className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold">Review your event</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Check everything before creating your event. You can save it as a
          draft and publish it later.
        </p>
      </div>

      {/* Event preview */}
      <div className="overflow-hidden rounded-2xl border bg-card">
        {data.coverImage ? (
          <div className="aspect-[3/1] overflow-hidden bg-muted">
            <img
              src={data.coverImage}
              alt=""
              className="size-full object-cover"
            />
          </div>
        ) : (
          <div className="flex aspect-[3/1] items-center justify-center bg-muted">
            <CalendarDays className="size-10 text-muted-foreground" />
          </div>
        )}

        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {data.eventType === "public_gathering"
                ? "Public gathering"
                : "Registration required"}
            </span>

            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
              {formatMode(data.mode)}
            </span>

            {data.eventType === "registration_required" && (
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
                {data.isPaid ? `${data.currency} ${data.price}` : "Free"}
              </span>
            )}
          </div>

          <div>
            <h3 className="text-2xl font-semibold tracking-tight">
              {data.title || "Untitled event"}
            </h3>

            {data.shortDescription && (
              <p className="mt-2 text-muted-foreground">
                {data.shortDescription}
              </p>
            )}
          </div>

          {data.description && (
            <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
              {data.description}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {data.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-muted px-2.5 py-1 text-xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Basic information */}
      <ReviewSection
        title="Event information"
        onEdit={() => {
          // The parent wizard can optionally expose
          // a setStep callback here.
        }}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <ReviewItem
            label="Category"
            value={categoryLabel || "Not selected"}
          />

          <ReviewItem
            label="Event type"
            value={
              data.eventType === "public_gathering"
                ? "Public gathering"
                : "Registration required"
            }
          />

          <ReviewItem label="Format" value={formatMode(data.mode)} />

          {data.eventType === "registration_required" && (
            <ReviewItem
              label="Registration"
              value={
                data.isPaid ? `Paid — ${data.currency} ${data.price}` : "Free"
              }
            />
          )}
        </div>
      </ReviewSection>

      <Separator />

      {/* Schedule */}
      <ReviewSection title="Schedule">
        <div className="space-y-4">
          {data.days.map((day) => (
            <div key={day.dayNumber} className="rounded-xl border p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Day {day.dayNumber}
                  </p>

                  <h4 className="mt-1 font-semibold">
                    {day.title || `Event day ${day.dayNumber}`}
                  </h4>
                </div>

                {day.maxAttendees && (
                  <span className="text-xs text-muted-foreground">
                    Up to {day.maxAttendees} attendees
                  </span>
                )}
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <InfoRow
                  icon={Clock}
                  label="Time"
                  value={`${formatDateTime(day.startsAt)} – ${formatDateTime(
                    day.endsAt,
                  )}`}
                />

                <InfoRow
                  icon={data.mode === "offline" ? MapPin : Video}
                  label={data.mode === "offline" ? "Location" : "Online"}
                  value={getLocation(day, data.mode)}
                />
              </div>

              {day.description && (
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  {day.description}
                </p>
              )}

              {day.agenda.length > 0 && (
                <div className="mt-5 border-t pt-4">
                  <p className="mb-3 text-sm font-medium">Agenda</p>

                  <div className="space-y-2">
                    {day.agenda.map((item, index) => (
                      <div
                        key={`${item.time}-${index}`}
                        className="flex gap-4 text-sm"
                      >
                        <span className="w-16 shrink-0 text-muted-foreground">
                          {item.time || "—"}
                        </span>

                        <div>
                          <p className="font-medium">
                            {item.title || "Untitled"}
                          </p>

                          {item.description && (
                            <p className="text-muted-foreground">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </ReviewSection>

      <Separator />

      {/* Registration */}
      {data.eventType === "registration_required" && (
        <>
          <ReviewSection title="Registration">
            <div className="grid gap-5 sm:grid-cols-2">
              <ReviewItem
                label="Price"
                value={data.isPaid ? `${data.currency} ${data.price}` : "Free"}
              />

              <ReviewItem
                label="Capacity"
                value={
                  data.maxAttendees
                    ? `${data.maxAttendees} attendees`
                    : "No limit"
                }
              />

              <ReviewItem
                label="Registration mode"
                value={
                  data.registrationMode === "full_event"
                    ? "Full event"
                    : "Selected days"
                }
              />

              <ReviewItem
                label="Deadline"
                value={
                  data.registrationDeadline
                    ? formatDateTime(data.registrationDeadline)
                    : "No deadline"
                }
              />
            </div>
          </ReviewSection>

          <Separator />
        </>
      )}

      {/* Organizer */}
      <ReviewSection title="Organizer">
        <div className="grid gap-5 sm:grid-cols-3">
          <ReviewItem
            label="Name"
            value={data.organizerName || "Not provided"}
          />

          <ReviewItem
            label="Email"
            value={data.contactEmail || "Not provided"}
          />

          <ReviewItem
            label="Phone"
            value={data.contactPhone || "Not provided"}
          />
        </div>
      </ReviewSection>

      {/* Status */}
      <div className="rounded-xl border bg-muted/30 p-5">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Check className="size-4 text-primary" />
          </div>

          <div>
            <p className="font-medium">Ready to create</p>

            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Your event will be created as a draft. You can review it, add
              media, and publish it from the event management page.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-4 border-t pt-6">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>

        <Button type="button" onClick={handleCreate}>
          Create event
        </Button>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function ReviewSection({
  title,
  children,
}: {
  title: string;
  onEdit?: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{title}</h3>
      </div>

      {children}
    </section>
  );
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{
    className?: string;
  }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>

        <p className="mt-0.5 text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function formatMode(mode: EventFormData["mode"]) {
  switch (mode) {
    case "offline":
      return "In person";

    case "online":
      return "Online";

    case "hybrid":
      return "Hybrid";
  }
}

function getLocation(
  day: EventFormData["days"][number],
  mode: EventFormData["mode"],
) {
  if (mode === "online") {
    return day.meetingLink || "Online meeting";
  }

  const location = [day.venueName, day.city, day.state]
    .filter(Boolean)
    .join(", ");

  if (mode === "hybrid") {
    if (location && day.meetingLink) {
      return `${location} + online`;
    }

    return location || day.meetingLink || "Hybrid";
  }

  return location || "Location not provided";
}

function formatDateTime(value: string) {
  if (!value) {
    return "Not set";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
