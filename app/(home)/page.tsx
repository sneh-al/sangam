import Hero from "@/app/(home)/Hero"
import { CategoryCarousel } from "@/app/(home)/CategoryCarousel"
import { LinkButton } from "@/components/ui/button"
import { Suspense } from "react"
import TrendingEvents from "./TrendingEvents"

export default function Page() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 md:px-10">
      <Hero />
      <CategoryCarousel />
      <section>
        <div className="mb-8 flex items-end justify-between">
          <h2 className="">Trending This Week</h2>
          <LinkButton href="#">View All →</LinkButton>
        </div>
        <Suspense>
          <TrendingEvents />
        </Suspense>
      </section>
    </div>
  )
}
