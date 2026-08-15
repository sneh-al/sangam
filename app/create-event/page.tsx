import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { EventWizard } from "./event-wizard";

export default async function CreateEventPage() {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();

  if (!data?.claims?.sub) {
    redirect("/login?next=/create-event");
  }

  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name, slug, icon")
    .order("name");

  if (error) {
    throw new Error("Unable to load event categories");
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8">
      <EventWizard categories={categories} />
    </main>
  );
}
