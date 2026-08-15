import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { LinkButton } from "./ui/button"

export default async function HostEventButton() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getClaims()
  if (error || !data?.claims) {
    redirect("/auth/login")
  }

  return (
    <LinkButton variant="default" href="/create-event" className="">
      Host an Event
    </LinkButton>
  )
}
