import { createClient } from "@/lib/supabase/client"
import { cacheLife } from "next/cache"

//getCategories
export const getCategories = async () => {
    const supabase = await createClient()
    return await supabase.from('categories').select('*')
}


export const getEventsbyTableName = async (tableName: string) => {

    const supabase = await createClient()
    return await supabase.from(tableName).select('*')


}


export const getEventBySlug = async (slug: string) => {

    const supabase = await createClient()
    return await supabase.from("events")
        .select(`
      *,
      event_days (*)
    `)
        .eq("slug", slug)
        .single();
}