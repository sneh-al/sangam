import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Calendar } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

const EventCard = ({
  event,
}: {
  event: {
    slug: string
    title: string
    starts_at: string
    cover_image: string
    category_name: string
  }
}) => {
  return (
    /* Link spans the 4 parent tracks and passes the subgrid down */
    <Link
      href={`/events/${event.slug}`}
      className="row-span-4 grid h-full grid-rows-subgrid"
    >
      {/* 
        Card is turned into a grid layout that inherits the 4 row tracks:
        Row 1: Image wrapper
        Row 2: CardHeader
        Row 3: CardContent
        Row 4: CardFooter
      */}
      <Card className="relative row-span-4 grid h-full grid-rows-subgrid pt-0 [anchor-name:--avatar-anchor]">
        {/* Row 1: Image container */}
        <div className="relative h-56 w-full bg-linear-to-br from-violet-500 to-purple-600">
          <Image
            src={event.cover_image}
            alt="Event"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            width={500}
            height={500}
            loading="lazy"
          />
        </div>
        <Badge className="absolute top-[3%] [position-anchor:--avatar-anchor] [position-area:top_right]">
          {event.category_name}
        </Badge>

        {/* Row 2: Header */}
        <CardHeader>
          <div className="font-label-sm mb-3 flex items-center gap-2 text-primary">
            <Calendar size={18} />
            <span className="flex flex-col">
              <span className="text-lg">
                {new Date(event.starts_at).toLocaleDateString()}
              </span>
              <span>{new Date(event.starts_at).toLocaleTimeString()}</span>
            </span>
          </div>
          <h4 className="">{event.title}</h4>
        </CardHeader>

        {/* Row 3: Content */}
        <CardContent className="">
          <p className="text-md line-clamp-2 text-muted-foreground">
            Experience the underground electronic scene with top DJs from around
            the globe in an immersive warehouse setting.
          </p>
        </CardContent>

        {/* Row 4: Footer */}
        <CardFooter className="flex-col border-t-0">
          <Separator />
          <div className="flex w-full items-center justify-between py-(--card-spacing)">
            <span className="font-label-md text-on-surface font-bold">$15</span>
            <Button
              className="font-mono"
              size="lg"
              variant={true ? "default" : "outline"}
            >
              Get Tickets
            </Button>
          </div>
        </CardFooter>
      </Card>
    </Link>
  )
}

export default EventCard
