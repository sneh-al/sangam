"use client"

import { CalendarClock, CircleDollarSign, Infinity, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"

import type { EventFormData } from "../event-wizard"

type Props = {
  data: EventFormData
  updateData: (data: Partial<EventFormData>) => void
  onNext: () => void
  onBack: () => void
}

function RegistrationStep({ data, updateData, onNext, onBack }: Props) {
  const requiresRegistration = data.eventType === "registration_required"

  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold">Registration</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Configure how people can join your event.
        </p>
      </div>

      {!requiresRegistration ? (
        <PublicGatheringInfo />
      ) : (
        <>
          {/* Price */}
          <div className="space-y-4">
            <div>
              <Label className="text-base">Ticket price</Label>

              <p className="text-sm text-muted-foreground">
                Decide whether attendees need to pay.
              </p>
            </div>

            <RadioGroup
              value={data.isPaid ? "paid" : "free"}
              onChange={(value) =>
                updateData({
                  isPaid: value === "paid",
                  price: value === "paid" ? data.price : 0,
                })
              }
              className="grid gap-4 md:grid-cols-2"
            >
              <PriceOption
                value="free"
                selected={!data.isPaid}
                icon={Infinity}
                title="Free"
                description="Anyone can register without payment."
              />

              <PriceOption
                value="paid"
                selected={data.isPaid}
                icon={CircleDollarSign}
                title="Paid"
                description="Attendees need to pay to register."
              />
            </RadioGroup>
          </div>

          {/* Paid event */}
          {data.isPaid && (
            <>
              <Separator />

              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="price">Price</Label>

                  <Input
                    id="price"
                    type="number"
                    min={0}
                    step="0.01"
                    value={data.price}
                    onChange={(event) =>
                      updateData({
                        price: Number(event.target.value) || 0,
                      })
                    }
                    placeholder="500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>

                  <Input
                    id="currency"
                    maxLength={3}
                    value={data.currency}
                    onChange={(event) =>
                      updateData({
                        currency: event.target.value.toUpperCase(),
                      })
                    }
                    placeholder="INR"
                  />

                  <p className="text-xs text-muted-foreground">
                    Use a 3-letter currency code such as INR, USD or EUR.
                  </p>
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* Capacity */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Users className="size-5" />
              </div>

              <div>
                <Label className="text-base">Maximum attendees</Label>

                <p className="text-sm text-muted-foreground">
                  Leave empty if there is no overall event limit.
                </p>
              </div>
            </div>

            <Input
              type="number"
              min={1}
              value={data.maxAttendees ?? ""}
              onChange={(event) =>
                updateData({
                  maxAttendees: event.target.value
                    ? Number(event.target.value)
                    : null,
                })
              }
              placeholder="No limit"
            />
          </div>

          <Separator />

          {/* Registration deadline */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <CalendarClock className="size-5" />
              </div>

              <div>
                <Label className="text-base">Registration deadline</Label>

                <p className="text-sm text-muted-foreground">
                  After this time, new registrations should not be accepted.
                </p>
              </div>
            </div>

            <Input
              type="datetime-local"
              value={toDatetimeLocal(data.registrationDeadline)}
              onChange={(event) =>
                updateData({
                  registrationDeadline: event.target.value || null,
                })
              }
            />

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                updateData({
                  registrationDeadline: null,
                })
              }
            >
              No deadline
            </Button>
          </div>

          <Separator />

          {/* Registration mode */}
          <div className="space-y-4">
            <div>
              <Label className="text-base">Registration mode</Label>

              <p className="text-sm text-muted-foreground">
                This matters when your event has multiple days.
              </p>
            </div>

            <RadioGroup
              value={data.registrationMode}
              onChange={(value) =>
                updateData({
                  registrationMode: value as EventFormData["registrationMode"],
                })
              }
              className="grid gap-4 md:grid-cols-2"
            >
              <RegistrationModeOption
                value="full_event"
                selected={data.registrationMode === "full_event"}
                title="Full event"
                description="One registration covers every event day."
              />

              <RegistrationModeOption
                value="selected_days"
                selected={data.registrationMode === "selected_days"}
                title="Selected days"
                description="Attendees choose the individual days they want to attend."
              />
            </RadioGroup>
          </div>
        </>
      )}

      {/* Organizer information */}
      <Separator />

      <div className="space-y-5">
        <div>
          <h3 className="font-medium">Organizer contact</h3>

          <p className="text-sm text-muted-foreground">
            Optional contact information attendees can use for questions.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Organizer name</Label>

            <Input
              value={data.organizerName}
              onChange={(event) =>
                updateData({
                  organizerName: event.target.value,
                })
              }
              placeholder="Your organization"
            />
          </div>

          <div className="space-y-2">
            <Label>Contact email</Label>

            <Input
              type="email"
              value={data.contactEmail}
              onChange={(event) =>
                updateData({
                  contactEmail: event.target.value,
                })
              }
              placeholder="hello@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label>Contact phone</Label>

            <Input
              type="tel"
              value={data.contactPhone}
              onChange={(event) =>
                updateData({
                  contactPhone: event.target.value,
                })
              }
              placeholder="+91 98765 43210"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>

        <Button type="button" onClick={onNext}>
          Continue
        </Button>
      </div>
    </section>
  )
}

function PublicGatheringInfo() {
  return (
    <div className="rounded-2xl border bg-muted/30 p-6">
      <div className="flex items-start gap-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-background">
          <Users className="size-5" />
        </div>

        <div>
          <h3 className="font-medium">No registration required</h3>

          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            This is a public gathering. People can discover the event and
            express interest, but they don&apos;t need to register.
          </p>
        </div>
      </div>
    </div>
  )
}

function PriceOption({
  value,
  selected,
  icon: Icon,
  title,
  description,
}: {
  value: string
  selected: boolean
  icon: React.ComponentType<{
    className?: string
  }>
  title: string
  description: string
}) {
  return (
    <Label
      htmlFor={`price-${value}`}
      className={[
        "flex cursor-pointer gap-4 rounded-xl border p-5",
        "transition-colors hover:bg-muted/50",
        selected ? "border-primary bg-primary/5" : "",
      ].join(" ")}
    >
      <RadioGroupItem id={`price-${value}`} value={value} className="mt-1" />

      <div className="flex gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Icon className="size-5" />
        </div>

        <div>
          <p className="font-medium">{title}</p>

          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
    </Label>
  )
}

function RegistrationModeOption({
  value,
  selected,
  title,
  description,
}: {
  value: string
  selected: boolean
  title: string
  description: string
}) {
  return (
    <Label
      htmlFor={`registration-${value}`}
      className={[
        "flex cursor-pointer gap-4 rounded-xl border p-5",
        "transition-colors hover:bg-muted/50",
        selected ? "border-primary bg-primary/5" : "",
      ].join(" ")}
    >
      <RadioGroupItem
        id={`registration-${value}`}
        value={value}
        className="mt-1"
      />

      <div>
        <p className="font-medium">{title}</p>

        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
    </Label>
  )
}

function toDatetimeLocal(value: string | null) {
  if (!value) {
    return ""
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  const offset = date.getTimezoneOffset() * 60 * 1000

  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export default RegistrationStep
