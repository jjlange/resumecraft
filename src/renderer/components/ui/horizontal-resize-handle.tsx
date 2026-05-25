import * as React from "react"
import { cn } from "../../lib/utils"

interface HorizontalResizeHandleProps {
  /** Called during drag with the delta Y (positive = moving down) */
  onResize: (deltaY: number) => void
  /** Called when drag ends */
  onResizeEnd?: () => void
  className?: string
}

/**
 * HorizontalResizeHandle - A horizontal resize handle with gradient indicator
 * Simplified version without the custom hook dependency.
 */
export function HorizontalResizeHandle({ onResize, onResizeEnd, className }: HorizontalResizeHandleProps) {
  const [isHovered, setIsHovered] = React.useState(false)
  const [isDragging, setIsDragging] = React.useState(false)
  const [mouseX, setMouseX] = React.useState(0)
  const lastYRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    if (!isDragging) {
      lastYRef.current = null
      return
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (lastYRef.current !== null) {
        const deltaY = e.clientY - lastYRef.current
        onResize(deltaY)
      }
      lastYRef.current = e.clientY
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      lastYRef.current = null
      onResizeEnd?.()
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, onResize, onResizeEnd])

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    lastYRef.current = e.clientY
  }

  const gradientStyle: React.CSSProperties = isHovered || isDragging ? {
    background: `linear-gradient(to right, transparent, var(--accent) ${mouseX - 40}px, var(--accent) ${mouseX + 40}px, transparent)`,
    opacity: 0.6,
    transition: 'opacity 150ms ease',
  } : {
    opacity: 0,
    transition: 'opacity 150ms ease',
  }

  return (
    <div
      className={cn(
        "relative flex h-px w-full items-center justify-center shrink-0",
        className
      )}
    >
      <div
        onMouseDown={handleMouseDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          setMouseX(e.clientX - rect.left)
        }}
        onMouseLeave={() => setIsHovered(false)}
        className="absolute inset-x-0 -top-1.5 -bottom-1.5 flex items-center cursor-row-resize"
      >
        {/* Static 1px separator */}
        <div className="w-full h-px bg-border" />

        {/* Gradient overlay */}
        <div
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5"
          style={gradientStyle}
        />
      </div>
    </div>
  )
}
