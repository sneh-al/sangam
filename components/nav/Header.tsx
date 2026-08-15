import React, { Suspense } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "../ui/button"
import { cacheLife } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import HostEventButton from "../HostEventButton"

const Header = async () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-[#f4f3f1] px-3 shadow-[4px_4px_0px_0px_rgba(15,23,42,0.15)] dark:bg-[#000000]">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex flex-col">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="font-sans text-3xl font-semibold tracking-tight text-primary"
            >
              GatherPulse
            </a>
          </div>
          <nav className="hidden items-center gap-2 md:flex"></nav>
        </div>
        <div className="flex items-center gap-4">
          <Suspense fallback={<div>Loading...</div>}>
            <HostEventButton />
            <User />
          </Suspense>
        </div>
      </div>
    </header>
  )
}

export default Header

async function getCachedAvatar() {
  "use cache: private" // 👈 Stored strictly in the user's browser memory
  cacheLife("days") // Cache it for days so it loads instantly on reload

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()

  return data?.claims?.user_metadata?.picture || null
}

// Your dynamic sub-component inside the Suspense block
async function User() {
  const avatarUrl = await getCachedAvatar()

  if (!avatarUrl) return <AvatarFallback>CN</AvatarFallback>

  return (
    <Avatar className="rounded">
      <AvatarImage src={avatarUrl} alt="User Avatar" />
      <AvatarFallback>CN</AvatarFallback>
    </Avatar>
  )
}
