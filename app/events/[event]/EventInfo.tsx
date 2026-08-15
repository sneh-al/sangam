import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Calendar, MapPin, Clock } from "lucide-react"
import Icon from "@/components/ui/icon"
import { Card } from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { getEventBySlug } from "@/lib/get-events"
import Image from "next/image"

const EventInfo = async ({
  eventparams,
}: {
  eventparams: Promise<{ event: string }>
}) => {
  const { event } = await eventparams

  const { data: eventData, error } = await getEventBySlug(event)

  console.log("Event Data:", eventData)

  if (error) {
    return (
      <section>
        <h2>Unable to load event</h2>
        <p>We couldn&lsquo;t load the event right now.</p>
      </section>
    )
  }

  if (!eventData) {
    return (
      <section>
        <h2>Event not found</h2>
        <p>This event doesn&apos;t exist or is no longer available.</p>
      </section>
    )
  }

  if (error) {
    return (
      <section>
        <h2>Unable to load event</h2>
        <p>We couldn&apos;t load event right now.</p>
      </section>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-3">
      <div className="space-y-4 py-8 md:py-12">
        <h1 className="font-bold">{eventData.title}</h1>
      </div>
      <div className="relative col-span-2 h-100 w-full overflow-hidden bg-linear-to-br from-violet-500/20 to-purple-600/30">
        <Image
          src={eventData.cover_image}
          alt={eventData.title}
          width={1000}
          height={1000}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <MainInfo eventData={eventData} />
        {/* Sidebar - Ticket Section */}
        <SideBar eventData={eventData} />
      </div>
    </div>
  )
}

export default EventInfo

const MainInfo = ({ eventData }: { eventData: any }) => {
  return (
    <div className="space-y-8 lg:col-span-2">
      <div className="rounded bg-card/50 p-4">
        {/* Event Information */}
        <div className="grid w-full gap-4 space-y-4 rounded font-sans md:grid-cols-2">
          <div className="flex items-start gap-3">
            <Icon>
              <Calendar className="mt-1 h-5 w-5 text-primary" />
            </Icon>
            <div>
              <p className="text-sm text-muted-foreground">Date & Time</p>
              <p className="font-medium">
                {new Date(eventData.starts_at).toLocaleDateString()} -{" "}
                {new Date(eventData.ends_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Icon>
              <Clock className="mt-1 h-5 w-5 text-primary" />
            </Icon>
            <div>
              <p className="text-sm text-muted-foreground">Time</p>
              <p className="font-medium">
                {new Date(eventData.starts_at).toLocaleTimeString()}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Icon>
              <MapPin className="mt-1 h-5 w-5 text-primary" />
            </Icon>
            <div>
              <p className="text-sm text-muted-foreground">Location</p>
              <p className="font-medium">{eventData?.location}</p>
              <Button variant="link" className="px-0">
                Get Directions
              </Button>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Icon>
              <MapPin className="mt-1 h-5 w-5 text-primary" />
            </Icon>
            <div>
              <p className="text-sm text-muted-foreground">Mode</p>
              <p className="font-medium">{eventData.mode}</p>
            </div>
          </div>
        </div>
        {/* Organizer Info */}
        <div className="flex items-center gap-4 rounded bg-card/70 p-4">
          <Avatar className="bg-linear-to-br from-violet-500 to-purple-600">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm text-muted-foreground">Organized by</p>
            <p className="font-medium">{eventData.organizer_name}</p>
          </div>
        </div>
      </div>

      <Separator />

      {/* Event Details */}
      <div className="space-y-4">
        <h4 className="flex items-center gap-2">About this event</h4>
        <p className="text-lg leading-relaxed">{eventData.description}</p>
        <div className="flex flex-wrap gap-2">
          {eventData.tags.map((item: string) => (
            <Badge
              variant="secondary-light"
              key={item}
              className="text-base capitalize"
            >
              {item}
            </Badge>
          ))}
        </div>
      </div>

      <Separator />

      <div className="space-y-4 rounded bg-card/50 p-4">
        <h4 className="flex items-center gap-2">Event Agenda & Schedule</h4>

        <Accordion defaultExpandedKeys={[eventData.event_days[0].id]}>
          {eventData.event_days.map((day) => (
            <AccordionItem key={day.id} id={day.id}>
              <AccordionTrigger className="items-center rounded-b-none bg-card/70 p-4 text-3xl font-bold text-accent">
                {new Date(day.starts_at).toDateString()}
              </AccordionTrigger>
              <AccordionContent className="rounded-b border border-card/70 p-4">
                <div className="flex flex-col gap-3">
                  {day.agenda.map((agendaItem) => (
                    <div
                      key={agendaItem.time}
                      className="flex items-baseline gap-4"
                    >
                      <Badge
                        variant="secondary-light"
                        className="h-auto text-primary"
                      >
                        {agendaItem.time}
                      </Badge>
                      <div className="w-full">
                        <h6 className="text-lg leading-relaxed">
                          {agendaItem.title}
                        </h6>
                        <p className="text-sm text-muted-foreground">
                          {agendaItem.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <Separator />
    </div>
  )
}

// sidebar
const SideBar = ({ eventData }) => {
  return (
    <aside className="lg:col-span-1">
      <Card className="sticky top-24 transform-none rounded-lg border bg-card p-6 shadow-lg">
        <div className="space-y-6">
          <div>
            <p className="text-sm text-muted-foreground">Ticket Price</p>
            {/* <p className="text-3xl font-bold">{eventData.price}</p> */}
          </div>

          <Separator />

          <div className="space-y-3">
            <Button size="lg" className="w-full font-mono">
              Get Tickets
            </Button>
            <Button size="lg" variant="outline" className="w-full">
              Share Event
            </Button>
          </div>

          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Secure payment processing</p>
            <p>• Instant ticket delivery</p>
            <p>• 24/7 customer support</p>
          </div>
        </div>
      </Card>
    </aside>
  )
}
