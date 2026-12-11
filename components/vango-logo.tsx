"use client"

import { cn } from "@/lib/utils"

interface VangoLogoProps {
  size?: "sm" | "md" | "lg" | "xl"
  variant?: "full" | "icon" | "text"
  className?: string
}

export function VangoLogo({ size = "md", variant = "full", className }: VangoLogoProps) {
  const sizeClasses = {
    sm: "h-6",
    md: "h-8",
    lg: "h-12",
    xl: "h-16",
  }

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl",
    xl: "text-4xl",
  }

  if (variant === "icon") {
    return (
      <div className={cn("flex items-center justify-center", className)}>
        <img src="/trugovan-logo.png" alt="TruGoVan" className={cn(sizeClasses[size], "w-auto object-contain")} />
      </div>
    )
  }

  if (variant === "text") {
    return (
      <span className={cn("font-bold text-orange-500", textSizeClasses[size], className)}>
        Tru<span className="text-orange-600">GoVan</span>
      </span>
    )
  }

  return (
    <div className={cn("flex items-center", className)}>
      <img src="/trugovan-logo.png" alt="TruGoVan" className={cn(sizeClasses[size], "w-auto object-contain")} />
    </div>
  )
}
