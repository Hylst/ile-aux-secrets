"use client"

// =============================================
// Composant de transition entre les vues
// Fade in/out fluide
// =============================================

import { useEffect, useState, type ReactNode } from "react"

interface ViewTransitionProps {
  children: ReactNode
  viewKey: string
}

export function ViewTransition({ children, viewKey }: ViewTransitionProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(false)
    const timer = setTimeout(() => setIsVisible(true), 50)
    return () => clearTimeout(timer)
  }, [viewKey])

  return (
    <div
      className={`transition-opacity duration-500 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      {children}
    </div>
  )
}
