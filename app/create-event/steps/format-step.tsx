"use client"

import { CalendarDays, Laptop, MapPin, Users, Video } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"

import type { EventFormData } from "../event-wizard"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"

type Props = {
  data: EventFormData
  updateData: (data: Partial<EventFormData>) => void
  onNext: () => void
  onBack: () => void
}

function FormatStep({ data, updateData, onNext, onBack }: Props) {
  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold">How will your event work?</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Choose how people will attend and whether registration is required.
        </p>
      </div>

      {/* Event type */}
      <div className="space-y-4">
        <div>
          <Label className="text-base">Event type</Label>

          <p className="text-sm text-muted-foreground">
            Decide whether people need to register.
          </p>
        </div>

        <RadioGroup
          value={data.eventType}
          onChange={(value) =>
            updateData({
              eventType: value as EventFormData["eventType"],
            })
          }
          className="grid gap-4 md:grid-cols-2"
        >
          <OptionCard
            value="public_gathering"
            selected={data.eventType === "public_gathering"}
            icon={Users}
            title="Public gathering"
            description="People can discover and express interest in your event without registering."
          />

          <OptionCard
            value="registration_required"
            selected={data.eventType === "registration_required"}
            icon={CalendarDays}
            title="Registration required"
            description="People must register before they can attend your event."
          />
        </RadioGroup>
      </div>

      <Separator />

      {/* Event mode */}
      <div className="space-y-4">
        <div>
          <Label className="text-base">Event format</Label>

          <p className="text-sm text-muted-foreground">
            Where will people attend your event?
          </p>
        </div>

        <RadioGroup
          value={data.mode}
          onChange={(value) =>
            updateData({
              mode: value as EventFormData["mode"],
            })
          }
          className="grid gap-4 md:grid-cols-3"
        >
          <OptionCard
            value="offline"
            selected={data.mode === "offline"}
            icon={MapPin}
            title="In person"
            description="People attend at a physical location."
          />

          <OptionCard
            value="online"
            selected={data.mode === "online"}
            icon={Laptop}
            title="Online"
            description="People join remotely through an online meeting."
          />

          <OptionCard
            value="hybrid"
            selected={data.mode === "hybrid"}
            icon={Video}
            title="Hybrid"
            description="People can attend either online or in person."
          />
        </RadioGroup>
      </div>

      {/* Registration mode */}
      {data.eventType === "registration_required" && (
        <>
          <Separator />

          <div className="space-y-4">
            <div>
              <Label className="text-base">Registration options</Label>

              <p className="text-sm text-muted-foreground">
                Decide how attendees register for a multi-day event.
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
              <OptionCard
                value="full_event"
                selected={data.registrationMode === "full_event"}
                icon={CalendarDays}
                title="Full event"
                description="Attendees register for the complete event."
              />

              <OptionCard
                value="selected_days"
                selected={data.registrationMode === "selected_days"}
                icon={CalendarDays}
                title="Selected days"
                description="Attendees can choose which event days they want to attend."
              />
            </RadioGroup>
          </div>
        </>
      )}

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

function OptionCard({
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
      htmlFor={value}
      className={[
        "relative flex cursor-pointer gap-4 rounded-xl border p-5 transition-colors",
        "hover:bg-muted/50",
        selected ? "border-primary bg-primary/5" : "border-border",
      ].join(" ")}
    >
      <RadioGroupItem id={value} value={value} className="mt-1" />

      <div className="flex min-w-0 flex-1 gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Icon className="size-5" />
        </div>

        <div>
          <p className="font-medium">{title}</p>

          <p className="mt-1 text-sm leading-5 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
    </Label>
  )
}

export default FormatStep
