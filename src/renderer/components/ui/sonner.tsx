import * as React from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Empty fragment to hide all toast icons
const NoIcon = () => <></>

interface ToasterComponentProps extends ToasterProps {
  theme?: 'light' | 'dark' | 'system'
}

const Toaster = ({ theme = 'system', ...props }: ToasterComponentProps) => {
  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-right"
      closeButton
      richColors={false}
      swipeDirections={["right"]}
      className="toaster group"
      icons={{
        success: <NoIcon />,
        info: <NoIcon />,
        warning: <NoIcon />,
        error: <NoIcon />,
        loading: <NoIcon />,
      }}
      toastOptions={{
        className: "!rounded-xl !backdrop-blur-xl group",
      }}
      style={
        {
          "--normal-bg": "transparent",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "transparent",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
