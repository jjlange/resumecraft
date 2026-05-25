import React from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback } from '../ui/avatar'

interface Props {
  onAvatarClick: () => void
  hideAvatar?: boolean
}

export function Topbar({ onAvatarClick, hideAvatar }: Props) {
  const { t } = useTranslation()
  return (
    <header
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      className="flex items-center justify-between px-4 py-2.5 flex-shrink-0 h-12 bg-background"
    >
      <div className="w-32 max-w-[20%] shrink" />

      <div className="shrink-0" />

      <div
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        className="flex items-center justify-end w-32 max-w-[20%] shrink pl-4"
      >
        <Avatar className="size-8 cursor-pointer ring-1 ring-foreground/10" onClick={onAvatarClick} style={{ visibility: hideAvatar ? 'hidden' : 'visible' }}>
          <AvatarFallback className="text-xs font-medium">JL</AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
