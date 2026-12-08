"use client"

// =============================================
// Effet machine a ecrire pour les textes narratifs
// Click / Espace / Enter pour passer l'animation
// =============================================

import { useEffect, useId, useState, useRef } from "react"
import { useTextOnlyMode } from "@/hooks/use-text-only"

interface TypewriterTextProps {
  text: string
  speed?: number
  onComplete?: () => void
  className?: string
}

export function TypewriterText({
  text,
  speed = 30,
  onComplete,
  className = "",
}: TypewriterTextProps) {
  const [displayedText, setDisplayedText] = useState("")
  const [isComplete, setIsComplete] = useState(false)
  const hintId = useId()
  const indexRef = useRef(0)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete
  const textOnlyMode = useTextOnlyMode()
  const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const skipAnimation = prefersReducedMotion || textOnlyMode

  useEffect(() => {
    setDisplayedText("")
    setIsComplete(false)
    indexRef.current = 0

    const typeChar = () => {
      if (indexRef.current < text.length) {
        setDisplayedText(text.slice(0, indexRef.current + 1))
        indexRef.current++
        timeoutRef.current = setTimeout(typeChar, speed)
      } else {
        setIsComplete(true)
        onCompleteRef.current?.()
      }
    }

    if (skipAnimation) {
      setDisplayedText(text)
      setIsComplete(true)
      onCompleteRef.current?.()
      return
    }

    timeoutRef.current = setTimeout(typeChar, speed)

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [text, speed, skipAnimation])

  const skip = () => {
    if (!isComplete) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      setDisplayedText(text)
      setIsComplete(true)
      onCompleteRef.current?.()
    }
  }

  return (
    <div className="relative">
      <p
        className={`${isComplete ? "" : "cursor-pointer"} ${className}`}
        onClick={isComplete ? undefined : skip}
        role={isComplete ? undefined : "button"}
        tabIndex={isComplete ? undefined : 0}
        aria-describedby={isComplete ? undefined : hintId}
        onKeyDown={isComplete ? undefined : (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            skip()
          }
        }}
      >
        {displayedText}
        {!isComplete && (
          <span className="inline-block w-[2px] h-[1em] bg-primary ml-0.5 align-text-bottom animate-typewriter-cursor" />
        )}
      </p>
      {!isComplete && <span id={hintId} className="sr-only">Cliquer pour passer le texte</span>}
      {!isComplete && (
        <span className="pointer-events-none absolute -top-1 right-0 text-[9px] uppercase tracking-wider text-primary/40">
          Cliquer pour passer
        </span>
      )}
    </div>
  )
}
