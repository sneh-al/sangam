"use client"

import { useState } from "react"

import { BasicInfoStep } from "./steps/basic-info-step"
import FormatStep from "./steps/format-step"
import ScheduleStep from "./steps/schedule-step"
import RegistrationStep from "./steps/registration-step"
import { ReviewStep } from "./steps/review-step"

type Category = {
  id: string
  name: string
  slug: string
  icon: string | null
}

export type EventFormData = {
  title: string
  categoryId: string
  shortDescription: string
  description: string

  eventType: "public_gathering" | "registration_required"

  registrationMode: "full_event" | "selected_days"

  mode: "offline" | "online" | "hybrid"

  isPaid: boolean
  price: number
  currency: string

  registrationDeadline: string | null
  maxAttendees: number | null

  organizerName: string
  contactEmail: string
  contactPhone: string

  coverImage: string
  tags: string[]

  days: Array<{
    dayNumber: number
    title: string
    description: string
    startsAt: string
    endsAt: string

    venueName: string
    address: string
    city: string
    state: string
    country: string

    latitude: number | null
    longitude: number | null

    meetingLink: string

    agenda: Array<{
      time: string
      title: string
      description: string
    }>

    maxAttendees: number | null
  }>
}

const initialData: EventFormData = {
  title: "",
  categoryId: "",
  shortDescription: "",
  description: "",

  eventType: "public_gathering",
  registrationMode: "full_event",

  mode: "offline",

  isPaid: false,
  price: 0,
  currency: "INR",

  registrationDeadline: null,
  maxAttendees: null,

  organizerName: "",
  contactEmail: "",
  contactPhone: "",

  coverImage: "",
  tags: [],

  days: [
    {
      dayNumber: 1,
      title: "",
      description: "",
      startsAt: "",
      endsAt: "",

      venueName: "",
      address: "",
      city: "",
      state: "",
      country: "",

      latitude: null,
      longitude: null,

      meetingLink: "",

      agenda: [],

      maxAttendees: null,
    },
  ],
}

export function EventWizard({ categories }: { categories: Category[] }) {
  const [step, setStep] = useState(0)
  const [data, setData] = useState<EventFormData>(initialData)

  function updateData(update: Partial<EventFormData>) {
    setData((current) => ({
      ...current,
      ...update,
    }))
  }

  function next() {
    setStep((current) => current + 1)
  }

  function previous() {
    setStep((current) => current - 1)
  }

  const steps = [
    <BasicInfoStep
      key="basic"
      data={data}
      categories={categories}
      updateData={updateData}
      onNext={next}
    />,

    <FormatStep
      key="format"
      data={data}
      updateData={updateData}
      onNext={next}
      onBack={previous}
    />,

    <ScheduleStep
      key="schedule"
      data={data}
      updateData={updateData}
      onNext={next}
      onBack={previous}
    />,

    <RegistrationStep
      key="registration"
      data={data}
      updateData={updateData}
      onNext={next}
      onBack={previous}
    />,

    <ReviewStep key="review" data={data} onBack={previous} />,
  ]

  return (
    <div className="space-y-8">
      <WizardHeader step={step} />

      {steps[step]}
    </div>
  )
}

function WizardHeader({ step }: { step: number }) {
  const labels = [
    "Basic information",
    "Format",
    "Schedule",
    "Registration",
    "Review",
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Create event</h1>

        <p className="text-muted-foreground">
          Set up your event and publish it when you&apos;re ready.
        </p>
      </div>

      <div className="flex gap-2">
        {labels.map((label, index) => (
          <div key={label} className="flex flex-1 flex-col gap-2">
            <div
              className={[
                "h-1 rounded-full",
                index <= step ? "bg-primary" : "bg-muted",
              ].join(" ")}
            />

            <span className="text-xs text-muted-foreground">
              {index + 1}. {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
