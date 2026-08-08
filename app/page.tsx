import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function Page() {
  return (
    <div className="flex min-h-svh p-6">
      <div className="flex max-w-md min-w-0 flex-col gap-4 text-sm leading-loose">
        <div>
          <h1 className="font-medium">Project ready!</h1>
          <h2>Start building</h2>
          <p className="text-muted">
            You may now add components and start building.
          </p>
          <p className="text-muted-foreground">
            We&apos;ve already added the button component for you.
          </p>
          <Button variant="outline" className="mt-2" size="xs">
            Button
          </Button>
          <Button variant="secondary" className="mt-2" size="sm">
            Button
          </Button>
          <Button className="mt-2">Button</Button>

          <Button variant="accent" className="mt-2" size="lg">
            Button
          </Button>
          <Button variant="destructive" className="mt-2" size="xs">
            Button
          </Button>
          <Button variant="ghost" className="mt-2">
            Button
          </Button>
          <Button variant="destructive-soft" className="mt-2">
            Button
          </Button>

          <div className="bg-muted text-muted-foreground">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Impedit
            nostrum nesciunt quas.
          </div>
          <p>
            Lorem ipsum dolor, sit amet consectetur adipisicing elit. Quidem,
            quasi illo? Excepturi distinctio aut vel quibusdam nobis eum, ipsam,
            possimus id laborum eligendi odio magni sed! Voluptatibus
            repudiandae aliquid necessitatibus!
          </p>
          <Card>
            <CardHeader>
              <CardTitle>Card Title</CardTitle>
              <CardDescription>Card Description</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Card Content</p>
            </CardContent>
          </Card>
        </div>
        <div className="font-mono text-xs text-muted-foreground">
          (Press <kbd>d</kbd> to toggle dark mode)
        </div>
      </div>
    </div>
  )
}
