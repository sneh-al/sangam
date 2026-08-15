import EventInfo from "./EventInfo"

export default async function EventPage({
  params,
}: {
  params: Promise<{ event: string }>
}) {
  return <EventInfo eventparams={params} />
}
