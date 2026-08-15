import { Card } from "../../components/ui/card"

const Hero = () => {
  return (
    <section className="mx-auto mt-8 mb-20 max-w-3xl text-center md:mt-12">
      <h1 className="mb-6 leading-tight">
        Discover Local. <br />
        <span className="relative inline-block text-primary">
          Join Together.
          <div className="left-0 -z-10 h-3 w-full -translate-y-1 -rotate-2 transform bg-accent"></div>
        </span>
      </h1>
      <p className="font-body-lg text-body-lg text-on-surface-variant mx-auto mb-10 max-w-xl">
        Discover live music, tech conferences, local art exhibits, and culinary
        pop-ups happening near you.
      </p>

      <Card className="relative mx-auto flex w-full max-w-2xl flex-row items-center rounded border border-foreground/40 p-2">
        <span className="text-outline ml-4">🔍</span>
        <input
          className="font-body-lg text-body-lg text-on-surface placeholder:text-outline-variant w-full border-none bg-transparent px-4 py-4 focus:ring-0"
          placeholder="Search events, organizers, or venues..."
          type="text"
        />
        <button className="font-label-md hover:bg-primary-container rounded border border-primary bg-primary px-8 py-4 text-primary-foreground transition-colors">
          Search
        </button>
      </Card>
    </section>
  )
}

export default Hero
