import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X as XIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogClose } from '../ui/dialog'
import { Input } from '../ui/input'
import { Button } from '../ui/button'

interface NewProjectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (name: string) => void
}

export function NewProjectModal({ open, onOpenChange, onCreate }: NewProjectModalProps) {
  const { t } = useTranslation()
  const [name, setName] = useState('')

  function handleCreate() {
    if (!name.trim()) return
    onCreate(name.trim())
    setName('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-md p-0 gap-0 overflow-hidden">
        <div className="flex flex-col p-6 gap-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">{t('newCvProject')}</h2>
            <DialogClose className="text-muted-foreground hover:text-foreground hover:bg-foreground/8 rounded-md p-1.5 -mr-1 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-ring">
              <XIcon className="size-4" />
            </DialogClose>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">{t('projectName')}</label>
            <Input
              autoFocus
              placeholder={t('projectNamePlaceholder')}
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>{t('cancel')}</Button>
            <Button onClick={handleCreate} disabled={!name.trim()}>{t('create')}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
