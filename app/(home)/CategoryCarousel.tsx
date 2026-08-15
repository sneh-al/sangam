import {
  Activity,
  BookOpen,
  Briefcase,
  Coffee,
  Cpu,
  Droplet,
  Film,
  Globe,
  Heart,
  Music,
  PlusSquare,
  Sun,
  Users,
  Wrench,
  Zap,
} from "lucide-react"
import type { ReactNode } from "react"

import { LinkButton } from "../../components/ui/button"
import { getCategories } from "@/lib/get-events"
import Icon from "@/components/ui/icon"

const ICON_MAP: Record<string, ReactNode> = {
  users: <Users className="h-5 w-5" />,
  music: <Music className="h-5 w-5" />,
  activity: <Activity className="h-5 w-5" />,
  "book-open": <BookOpen className="h-5 w-5" />,
  tool: <Wrench className="h-5 w-5" />,
  briefcase: <Briefcase className="h-5 w-5" />,
  heart: <Heart className="h-5 w-5" />,
  droplet: <Droplet className="h-5 w-5" />,
  globe: <Globe className="h-5 w-5" />,
  sun: <Sun className="h-5 w-5" />,
  cpu: <Cpu className="h-5 w-5" />,
  "plus-square": <PlusSquare className="h-5 w-5" />,
  zap: <Zap className="h-5 w-5" />,
  coffee: <Coffee className="h-5 w-5" />,
  film: <Film className="h-5 w-5" />,
}

export async function CategoryCarousel() {
  const { data, error } = await getCategories()

  if (error) {
    return (
      <section>
        <h3>Popular Categories</h3>
        <p>Unable to load categories.</p>
      </section>
    )
  }

  if (!data?.length) {
    return null
  }

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h3>Popular Categories</h3>
      </div>

      <div className="flex scrollbar-none items-center gap-4 overflow-x-auto px-1 pt-2 pb-4">
        <CategoryCard
          key="all"
          cat={{
            id: "all",
            name: "All Events",
            slug: "allevents",
            icon: "users",
            color: "#6366f1",
          }}
        />
        {data.map((cat) => (
          <CategoryCard key={cat.id} cat={cat} />
        ))}
      </div>
    </section>
  )
}

const CategoryCard = ({
  cat,
}: {
  cat: {
    id: string
    name: string
    slug: string
    icon: string
    color: string
  }
}) => {
  return (
    <LinkButton
      variant="outline"
      href={`/categories/${cat.slug}`}
      className="group flex h-30! min-w-37.5 shrink-0 flex-col items-start rounded-md p-4 text-left shadow-sm transition-all hover:shadow-md"
    >
      <Icon
        className="h-10 w-10 transition-transform group-hover:scale-110"
        style={{
          color: cat.color,
          backgroundColor: `${cat.color}12`,
        }}
      >
        {ICON_MAP[cat.icon] ?? <Users className="h-5 w-5" />}
      </Icon>

      <div>
        <p className="max-w-30 truncate text-sm font-bold group-hover:text-primary">
          {cat.name}
        </p>

        <p className="text-xs text-slate-400">12 events</p>
      </div>
    </LinkButton>
  )
}
