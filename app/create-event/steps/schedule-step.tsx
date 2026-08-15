"use client"

import {
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Plus,
  Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"

import type { EventFormData } from "../event-wizard"

type Props = {
  data: EventFormData
  updateData: (data: Partial<EventFormData>) => void
  onNext: () => void
  onBack: () => void
}

function ScheduleStep({ data, updateData, onNext, onBack }: Props) {
  function updateDay(
    index: number,
    update: Partial<EventFormData["days"][number]>
  ) {
    const days = [...data.days]

    days[index] = {
      ...days[index],
      ...update,
    }

    updateData({ days })
  }

  function addDay() {
    const lastDay = data.days.at(-1)

    const nextDay = {
      dayNumber: data.days.length + 1,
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

      maxAttendees: lastDay?.maxAttendees ?? null,
    }

    updateData({
      days: [...data.days, nextDay],
    })
  }

  function removeDay(index: number) {
    if (data.days.length === 1) {
      return
    }

    const days = data.days
      .filter((_, i) => i !== index)
      .map((day, i) => ({
        ...day,
        dayNumber: i + 1,
      }))

    updateData({ days })
  }

  function moveDay(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1

    if (targetIndex < 0 || targetIndex >= data.days.length) {
      return
    }

    const days = [...data.days]

    const current = days[index]

    days[index] = days[targetIndex]
    days[targetIndex] = current

    const normalized = days.map((day, i) => ({
      ...day,
      dayNumber: i + 1,
    }))

    updateData({
      days: normalized,
    })
  }

  function addAgendaItem(dayIndex: number) {
    const day = data.days[dayIndex]

    updateDay(dayIndex, {
      agenda: [
        ...day.agenda,
        {
          time: "",
          title: "",
          description: "",
        },
      ],
    })
  }

  function updateAgendaItem(
    dayIndex: number,
    agendaIndex: number,
    update: Partial<EventFormData["days"][number]["agenda"][number]>
  ) {
    const day = data.days[dayIndex]

    const agenda = [...day.agenda]

    agenda[agendaIndex] = {
      ...agenda[agendaIndex],
      ...update,
    }

    updateDay(dayIndex, { agenda })
  }

  function removeAgendaItem(dayIndex: number, agendaIndex: number) {
    const day = data.days[dayIndex]

    updateDay(dayIndex, {
      agenda: day.agenda.filter((_, index) => index !== agendaIndex),
    })
  }

  // const isOffline = data.mode === "offline";

  const isOnline = data.mode === "online"

  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold">Schedule your event</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Add the dates, times, locations and agenda for each day.
        </p>
      </div>

      <div className="space-y-6">
        {data.days.map((day, dayIndex) => (
          <div key={day.dayNumber} className="rounded-2xl border bg-card">
            {/* Day header */}
            <div className="flex items-center justify-between gap-4 border-b p-5">
              <div>
                <p className="text-sm text-muted-foreground">
                  Day {day.dayNumber}
                </p>

                <h3 className="font-semibold">
                  {day.title || `Event day ${day.dayNumber}`}
                </h3>
              </div>

              <div className="flex items-center gap-1">
                {dayIndex > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => moveDay(dayIndex, "up")}
                  >
                    <ChevronUp />
                    <span className="sr-only">Move day up</span>
                  </Button>
                )}

                {dayIndex < data.days.length - 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => moveDay(dayIndex, "down")}
                  >
                    <ChevronDown />
                    <span className="sr-only">Move day down</span>
                  </Button>
                )}

                {data.days.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => removeDay(dayIndex)}
                  >
                    <Trash2 />
                    <span className="sr-only">Remove day</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-6 p-5">
              {/* Day information */}
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Day title</Label>

                  <Input
                    value={day.title}
                    onChange={(event) =>
                      updateDay(dayIndex, {
                        title: event.target.value,
                      })
                    }
                    placeholder="e.g. Opening Ceremony"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Maximum attendees</Label>

                  <Input
                    type="number"
                    min={1}
                    value={day.maxAttendees ?? ""}
                    onChange={(event) =>
                      updateDay(dayIndex, {
                        maxAttendees: event.target.value
                          ? Number(event.target.value)
                          : null,
                      })
                    }
                    placeholder="No limit"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Day description</Label>

                <Textarea
                  value={day.description}
                  onChange={(event) =>
                    updateDay(dayIndex, {
                      description: event.target.value,
                    })
                  }
                  placeholder="What will happen on this day?"
                />
              </div>

              <Separator />

              {/* Date and time */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="size-4" />

                  <h4 className="font-medium">Date & time</h4>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>Start</Label>

                    <Input
                      type="datetime-local"
                      value={toDatetimeLocal(day.startsAt)}
                      onChange={(event) =>
                        updateDay(dayIndex, {
                          startsAt: event.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>End</Label>

                    <Input
                      type="datetime-local"
                      value={toDatetimeLocal(day.endsAt)}
                      onChange={(event) =>
                        updateDay(dayIndex, {
                          endsAt: event.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Location */}
              {!isOnline && (
                <>
                  <Separator />

                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4" />

                      <h4 className="font-medium">Location</h4>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Venue name</Label>

                        <Input
                          value={day.venueName}
                          onChange={(event) =>
                            updateDay(dayIndex, {
                              venueName: event.target.value,
                            })
                          }
                          placeholder="e.g. City Sports Ground"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Address</Label>

                        <Input
                          value={day.address}
                          onChange={(event) =>
                            updateDay(dayIndex, {
                              address: event.target.value,
                            })
                          }
                          placeholder="Street / area"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>City</Label>

                        <Input
                          value={day.city}
                          onChange={(event) =>
                            updateDay(dayIndex, {
                              city: event.target.value,
                            })
                          }
                          placeholder="Surat"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>State</Label>

                        <Input
                          value={day.state}
                          onChange={(event) =>
                            updateDay(dayIndex, {
                              state: event.target.value,
                            })
                          }
                          placeholder="Gujarat"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Country</Label>

                        <Input
                          value={day.country}
                          onChange={(event) =>
                            updateDay(dayIndex, {
                              country: event.target.value,
                            })
                          }
                          placeholder="India"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Meeting link</Label>

                        <Input
                          value={day.meetingLink}
                          onChange={(event) =>
                            updateDay(dayIndex, {
                              meetingLink: event.target.value,
                            })
                          }
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Online meeting */}
              {isOnline && (
                <>
                  <Separator />

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium">Online meeting</h4>

                      <p className="text-sm text-muted-foreground">
                        Add the link attendees will use to join.
                      </p>
                    </div>

                    <Input
                      value={day.meetingLink}
                      onChange={(event) =>
                        updateDay(dayIndex, {
                          meetingLink: event.target.value,
                        })
                      }
                      placeholder="https://meet.google.com/..."
                    />
                  </div>
                </>
              )}

              {/* Hybrid meeting */}
              {data.mode === "hybrid" && (
                <>
                  <Separator />

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium">Online access</h4>

                      <p className="text-sm text-muted-foreground">
                        Add the online meeting link for remote attendees.
                      </p>
                    </div>

                    <Input
                      value={day.meetingLink}
                      onChange={(event) =>
                        updateDay(dayIndex, {
                          meetingLink: event.target.value,
                        })
                      }
                      placeholder="https://meet.google.com/..."
                    />
                  </div>
                </>
              )}

              {/* Agenda */}
              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-medium">Agenda</h4>

                    <p className="text-sm text-muted-foreground">
                      Add the activities for this day.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addAgendaItem(dayIndex)}
                  >
                    <Plus />
                    Add item
                  </Button>
                </div>

                {day.agenda.length === 0 ? (
                  <div className="rounded-xl border border-dashed p-6 text-center">
                    <p className="text-sm text-muted-foreground">
                      No agenda items yet.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {day.agenda.map((item, agendaIndex) => (
                      <div
                        key={agendaIndex}
                        className="grid gap-3 rounded-xl border p-4 md:grid-cols-[120px_1fr_auto]"
                      >
                        <Input
                          type="time"
                          value={item.time}
                          onChange={(event) =>
                            updateAgendaItem(dayIndex, agendaIndex, {
                              time: event.target.value,
                            })
                          }
                        />

                        <div className="space-y-3">
                          <Input
                            value={item.title}
                            onChange={(event) =>
                              updateAgendaItem(dayIndex, agendaIndex, {
                                title: event.target.value,
                              })
                            }
                            placeholder="Activity title"
                          />

                          <Input
                            value={item.description}
                            onChange={(event) =>
                              updateAgendaItem(dayIndex, agendaIndex, {
                                description: event.target.value,
                              })
                            }
                            placeholder="Short description"
                          />
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() =>
                            removeAgendaItem(dayIndex, agendaIndex)
                          }
                        >
                          <Trash2 />

                          <span className="sr-only">Remove agenda item</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={addDay}
      >
        <Plus />
        Add another day
      </Button>

      <div className="flex items-center justify-between pt-4">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>

        <Button
          type="button"
          onClick={onNext}
          isDisabled={
            data.days.length === 0 ||
            data.days.some(
              (day) =>
                !day.startsAt ||
                !day.endsAt ||
                new Date(day.endsAt) < new Date(day.startsAt)
            )
          }
        >
          Continue
        </Button>
      </div>
    </section>
  )
}

function toDatetimeLocal(value: string) {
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

export default ScheduleStep
