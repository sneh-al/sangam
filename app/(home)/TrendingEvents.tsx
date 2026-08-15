import EventCard from "@/components/EventCard"
import { TrendingEventsView } from "@/lib/const"
import { getEventsbyTableName } from "@/lib/get-events"

const TrendingEvents = async () => {
  const { data, error } = await getEventsbyTableName(TrendingEventsView)
  if (error) {
    return (
      <section>
        <h2>Unable to load trending events</h2>
        <p>We couldn&apos;t load trending events right now.</p>
      </section>
    )
  }
  if (!data?.length) {
    return (
      <section>
        <h2>No trending events</h2>
        <p>There are no trending events right now.</p>
      </section>
    )
  }
  return (
    <section>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </section>
  )
}

export default TrendingEvents
