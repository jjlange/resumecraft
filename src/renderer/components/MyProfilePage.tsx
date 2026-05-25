import React, { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, MapPin, Briefcase, X, GripVertical, Plus, GraduationCap } from 'lucide-react'
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog'

export interface WorkEntry {
  id: string
  employer: string
  role: string
  type: 'full-time' | 'part-time' | 'contract'
  arrangement: 'on-site' | 'remote' | 'hybrid'
  from: string
  to: string
  present: boolean
  description: string
}

export interface EducationEntry {
  id: string
  institution: string
  degree: string
  from: string
  to: string
  present: boolean
  description: string
}

function SortableSkill({ id, onRemove }: { id: string; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
      className="flex items-center gap-1 bg-foreground/8 hover:bg-foreground/12 rounded-full pl-2 pr-1 py-0.5 text-xs font-medium group"
    >
      <span {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-muted-foreground/40 hover:text-muted-foreground">
        <GripVertical className="size-3" />
      </span>
      {id}
      <button onClick={onRemove} className="ml-0.5 text-muted-foreground/40 hover:text-foreground transition-colors">
        <X className="size-3" />
      </button>
    </div>
  )
}

function WorkEntryForm({ entry, onChange, onRemove }: { entry: WorkEntry; onChange: (e: WorkEntry) => void; onRemove: () => void }) {
  const { t } = useTranslation()
  const set = (k: keyof WorkEntry) => (v: string | boolean) => onChange({ ...entry, [k]: v })
  return (
    <div className="space-y-3 p-3 rounded-lg border border-foreground/10 bg-foreground/2 relative">
      <button onClick={onRemove} className="absolute top-2.5 right-2.5 text-muted-foreground/40 hover:text-foreground transition-colors"><X className="size-3.5" /></button>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('employer')}</Label>
          <Input value={entry.employer} onChange={e => set('employer')(e.target.value)} placeholder={t('employerPlaceholder')} className="h-7 text-xs" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('jobTitle')}</Label>
          <Input value={entry.role} onChange={e => set('role')(e.target.value)} placeholder={t('rolePlaceholder')} className="h-7 text-xs" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('employmentType')}</Label>
          <Select value={entry.type} onValueChange={v => set('type')(v)}>
            <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="full-time">{t('fullTime')}</SelectItem>
              <SelectItem value="part-time">{t('partTime')}</SelectItem>
              <SelectItem value="contract">{t('contract')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('workArrangement')}</Label>
          <Select value={entry.arrangement} onValueChange={v => set('arrangement')(v)}>
            <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="on-site">{t('onSite')}</SelectItem>
              <SelectItem value="remote">{t('remote')}</SelectItem>
              <SelectItem value="hybrid">{t('hybrid')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('from')}</Label>
          <Input type="month" value={entry.from} onChange={e => set('from')(e.target.value)} className="h-7 text-xs" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('to')}</Label>
          <div className="flex items-center gap-2">
            <Input type="month" value={entry.to} onChange={e => set('to')(e.target.value)} disabled={entry.present} className="h-7 text-xs flex-1" />
            <label className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap cursor-pointer">
              <input type="checkbox" checked={entry.present} onChange={e => { set('present')(e.target.checked); if (e.target.checked) set('to')('') }} className="size-3" />
              {t('present')}
            </label>
          </div>
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">{t('bio')}</Label>
        <Textarea value={entry.description} onChange={e => set('description')(e.target.value)} placeholder={t('descriptionPlaceholder')} rows={2} className="resize-none text-xs" />
      </div>
    </div>
  )
}

function EducationEntryForm({ entry, onChange, onRemove }: { entry: EducationEntry; onChange: (e: EducationEntry) => void; onRemove: () => void }) {
  const { t } = useTranslation()
  const set = (k: keyof EducationEntry) => (v: string | boolean) => onChange({ ...entry, [k]: v })
  return (
    <div className="space-y-3 p-3 rounded-lg border border-foreground/10 bg-foreground/2 relative">
      <button onClick={onRemove} className="absolute top-2.5 right-2.5 text-muted-foreground/40 hover:text-foreground transition-colors"><X className="size-3.5" /></button>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('institution')}</Label>
          <Input value={entry.institution} onChange={e => set('institution')(e.target.value)} placeholder={t('institutionPlaceholder')} className="h-7 text-xs" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('degree')}</Label>
          <Input value={entry.degree} onChange={e => set('degree')(e.target.value)} placeholder={t('degreePlaceholder')} className="h-7 text-xs" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('from')}</Label>
          <Input type="month" value={entry.from} onChange={e => set('from')(e.target.value)} className="h-7 text-xs" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{t('to')}</Label>
          <div className="flex items-center gap-2">
            <Input type="month" value={entry.to} onChange={e => set('to')(e.target.value)} disabled={entry.present} className="h-7 text-xs flex-1" />
            <label className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap cursor-pointer">
              <input type="checkbox" checked={entry.present} onChange={e => { set('present')(e.target.checked); if (e.target.checked) set('to')('') }} className="size-3" />
              {t('present')}
            </label>
          </div>
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">{t('bio')}</Label>
        <Textarea value={entry.description} onChange={e => set('description')(e.target.value)} placeholder={t('descriptionPlaceholder')} rows={2} className="resize-none text-xs" />
      </div>
    </div>
  )
}

interface Props {
  profile: { name: string; title: string; location: string; website: string; bio: string }
  setProfileName: (v: string) => void
  setProfileTitle: (v: string) => void
  setProfileLocation: (v: string) => void
  setProfileWebsite: (v: string) => void
  setProfileBio: (v: string) => void
  skills: string[]
  setSkills: (v: string[]) => void
  work: WorkEntry[]
  setWork: (v: WorkEntry[]) => void
  education: EducationEntry[]
  setEducation: (v: EducationEntry[]) => void
}

export function MyProfilePage({ profile, setProfileName, setProfileTitle, setProfileLocation, setProfileWebsite, setProfileBio, skills, setSkills, work, setWork, education, setEducation }: Props) {
  const { t } = useTranslation()
  const { name, title, location, website, bio } = profile
  const [saved, setSaved] = useState(false)
  const [newSkill, setNewSkill] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    if (over && active.id !== over.id) {
      const oldIndex = skills.indexOf(active.id as string)
      const newIndex = skills.indexOf(over.id as string)
      setSkills(arrayMove(skills, oldIndex, newIndex))
    }
  }

  const addSkill = () => {
    const s = newSkill.trim()
    if (s && !skills.includes(s)) setSkills([...skills, s])
    setNewSkill('')
    inputRef.current?.focus()
  }

  const [workDialog, setWorkDialog] = useState(false)
  const [eduDialog, setEduDialog] = useState(false)
  const [draftWork, setDraftWork] = useState<WorkEntry | null>(null)
  const [draftEdu, setDraftEdu] = useState<EducationEntry | null>(null)

  const openAddWork = () => { setDraftWork({ id: crypto.randomUUID(), employer: '', role: '', type: 'full-time', arrangement: 'on-site', from: '', to: '', present: false, description: '' }); setWorkDialog(true) }
  const openAddEdu = () => { setDraftEdu({ id: crypto.randomUUID(), institution: '', degree: '', from: '', to: '', present: false, description: '' }); setEduDialog(true) }

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="relative shrink-0">
        <div className="h-28 bg-gradient-to-br from-accent/30 via-accent/10 to-transparent" />
      </div>

      <div className="px-6 pt-6 pb-6 space-y-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-xs text-muted-foreground">{t('fullName')}</Label>
            <Input id="name" value={name} onChange={e => setProfileName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-xs text-muted-foreground">{t('jobTitle')}</Label>
            <Input id="title" value={title} onChange={e => setProfileTitle(e.target.value)} placeholder={t('jobTitlePlaceholder')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location" className="text-xs text-muted-foreground">{t('location')}</Label>
            <div className="relative">
              <MapPin className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
              <Input id="location" value={location} onChange={e => setProfileLocation(e.target.value)} className="pl-8" placeholder={t('locationPlaceholder')} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="website" className="text-xs text-muted-foreground">{t('website')}</Label>
            <div className="relative">
              <Link className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
              <Input id="website" value={website} onChange={e => setProfileWebsite(e.target.value)} className="pl-8" placeholder={t('websitePlaceholder')} />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bio" className="text-xs text-muted-foreground">{t('bio')}</Label>
          <Textarea id="bio" value={bio} onChange={e => setProfileBio(e.target.value)} rows={3} placeholder={t('bioPlaceholder')} className="resize-none" />
          <p className="text-xs text-muted-foreground text-right">{bio.length}/300</p>
        </div>

        <Separator />

        {/* Skills */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <Briefcase className="size-3.5 text-muted-foreground" />
            <span className="text-sm font-medium">{t('skills')}</span>
          </div>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={skills} strategy={horizontalListSortingStrategy}>
              <div className="flex flex-wrap gap-1.5">
                {skills.map(skill => (
                  <SortableSkill key={skill} id={skill} onRemove={() => setSkills(skills.filter(s => s !== skill))} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
          <form onSubmit={e => { e.preventDefault(); addSkill() }} className="flex gap-2 mt-1">
            <Input ref={inputRef} value={newSkill} onChange={e => setNewSkill(e.target.value)} placeholder={t('addSkill')} className="h-7 text-xs" />
            <Button type="submit" size="sm" variant="outline" className="h-7 text-xs px-3" disabled={!newSkill.trim()}>+</Button>
          </form>
        </div>

        <Separator />

        {/* Work Experience */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="size-3.5 text-muted-foreground" />
              <span className="text-sm font-medium">{t('workExperience')}</span>
            </div>
            <button onClick={openAddWork} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <Plus className="size-3" />{t('addPosition')}
            </button>
          </div>
          <div className="space-y-2">
            {work.map(entry => (
              <WorkEntryForm
                key={entry.id}
                entry={entry}
                onChange={updated => setWork(work.map(w => w.id === updated.id ? updated : w))}
                onRemove={() => setWork(work.filter(w => w.id !== entry.id))}
              />
            ))}
          </div>
        </div>

        <Separator />

        {/* Education */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="size-3.5 text-muted-foreground" />
              <span className="text-sm font-medium">{t('education')}</span>
            </div>
            <button onClick={openAddEdu} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <Plus className="size-3" />{t('addEducation')}
            </button>
          </div>
          <div className="space-y-2">
            {education.map(entry => (
              <EducationEntryForm
                key={entry.id}
                entry={entry}
                onChange={updated => setEducation(education.map(e => e.id === updated.id ? updated : e))}
                onRemove={() => setEducation(education.filter(e => e.id !== entry.id))}
              />
            ))}
          </div>
        </div>

        <Separator />

        <div className="flex justify-end">
          <Button size="sm" onClick={handleSave} className="min-w-20">
            {saved ? t('saved') : t('saveChanges')}
          </Button>
        </div>
      </div>

      {/* Add Work Dialog */}
      <Dialog open={workDialog} onOpenChange={setWorkDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{t('addPosition')}</DialogTitle></DialogHeader>
          {draftWork && <WorkEntryForm entry={draftWork} onChange={setDraftWork} onRemove={() => setWorkDialog(false)} />}
          <DialogFooter>
            <DialogClose asChild><Button variant="outline" size="sm">{t('cancel')}</Button></DialogClose>
            <Button size="sm" onClick={() => { if (draftWork) { setWork([...work, draftWork]); setWorkDialog(false) } }}>{t('create')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Education Dialog */}
      <Dialog open={eduDialog} onOpenChange={setEduDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{t('addEducation')}</DialogTitle></DialogHeader>
          {draftEdu && <EducationEntryForm entry={draftEdu} onChange={setDraftEdu} onRemove={() => setEduDialog(false)} />}
          <DialogFooter>
            <DialogClose asChild><Button variant="outline" size="sm">{t('cancel')}</Button></DialogClose>
            <Button size="sm" onClick={() => { if (draftEdu) { setEducation([...education, draftEdu]); setEduDialog(false) } }}>{t('create')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
