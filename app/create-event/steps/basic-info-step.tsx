"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

import type { EventFormData } from "../event-wizard"

type Category = {
  id: string
  name: string
}

export function BasicInfoStep({
  data,
  categories,
  updateData,
  onNext,
}: {
  data: EventFormData
  categories: Category[]
  updateData: (data: Partial<EventFormData>) => void
  onNext: () => void
}) {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Tell us about your event</h2>

        <p className="text-sm text-muted-foreground">
          Start with the basic information people will see.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Event title</Label>

        <Input
          id="title"
          value={data.title}
          onChange={(event) =>
            updateData({
              title: event.target.value,
            })
          }
          placeholder="e.g. Community Cricket Tournament"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>

        <select
          id="category"
          value={data.categoryId}
          onChange={(event) =>
            updateData({
              categoryId: event.target.value,
            })
          }
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">Select category</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="short-description">Short description</Label>

        <Textarea
          id="short-description"
          maxLength={300}
          value={data.shortDescription}
          onChange={(event) =>
            updateData({
              shortDescription: event.target.value,
            })
          }
          placeholder="A short description of your event..."
        />

        <p className="text-xs text-muted-foreground">
          {data.shortDescription.length}/300
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>

        <Textarea
          id="description"
          value={data.description}
          onChange={(event) =>
            updateData({
              description: event.target.value,
            })
          }
          className="min-h-40"
          placeholder="Tell people what this event is about..."
        />
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          onClick={onNext}
          isDisabled={!data.title || !data.categoryId}
        >
          Continue
        </Button>
      </div>
    </section>
  )
}
