import { cn } from "@/lib/utils"
import React from "react"

//  icon reusable compant with classname and props
const Icon = ({
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  className?: string
}) => {
  return (
    <span
      {...props}
      className={cn(
        "flex items-center justify-center rounded-md bg-primary/10 p-3",
        className
      )}
    >
      {children}
    </span>
  )
}

export default Icon
