import * as React from "react"
import * as ResizablePrimitive from "react-resizable-panels"
import { cn } from "../../lib/utils"

interface GradientResizeHandleProps {
  className?: string
  /** Height at which to place horizontal connector line (matches header separator) */
  headerHeight?: number
}

/**
 * GradientResizeHandle - A resize handle with a gradient indicator that follows the cursor
 * Simplified version without the custom hook dependency.
 */
export function GradientResizeHandle({ className, headerHeight = 50 }: GradientResizeHandleProps) {
  const [isHovered, setIsHovered] = React.useState(false)
  const [mouseY, setMouseY] = React.useState(0)
  const ref = React.useRef<HTMLDivElement>(null)

  const handleMouseMove = React.useCallback((e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect()
    if (rect) {
      setMouseY(e.clientY - rect.top)
    }
  }, [])

  const gradientStyle: React.CSSProperties = isHovered ? {
    background: `linear-gradient(to bottom, transparent, var(--accent) ${mouseY - 40}px, var(--accent) ${mouseY + 40}px, transparent)`,
    opacity: 0.6,
    transition: 'opacity 150ms ease',
  } : {
    opacity: 0,
    transition: 'opacity 150ms ease',
  }

  return (
    <ResizablePrimitive.PanelResizeHandle
      className={cn(
        "relative flex w-px items-center justify-center",
        "border-0 shadow-none outline-none ring-0",
        "focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0",
        "after:hidden before:hidden",
        className
      )}
    >
      {/* Horizontal connector */}
      <div
        className="absolute h-px bg-border"
        style={{ top: headerHeight, left: -6, right: 0 }}
      />

      {/* Touch area container */}
      <div
        ref={ref}
        onMouseEnter={() => setIsHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setIsHovered(false)}
        className="absolute inset-y-0 -left-1.5 -right-1.5 flex justify-center cursor-col-resize"
      >
        {/* Static 1px separator */}
        <div className="w-px h-full bg-border" />

        {/* Gradient overlay */}
        <div
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-0.5"
          style={gradientStyle}
        />
      </div>
    </ResizablePrimitive.PanelResizeHandle>
  )
}
