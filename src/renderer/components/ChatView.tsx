import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowUp, Copy, Folder, ChevronDown, X, Code } from 'lucide-react'
import { streamChat, listModels } from '../lib/llm'
import { toast } from 'sonner'
import type { Project } from '../types/project'
import SYSTEM_PROMPT_INITIAL from '../prompts/initial.md?raw'
import SYSTEM_PROMPT_EDIT from '../prompts/edit.md?raw'
import { getElectron } from '../electron-api'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog'
import { ScrollArea } from './ui/scroll-area'

interface Message {
  id: number
  role: 'user' | 'assistant'
  content: string
  duration?: number // ms
}

function getSuggestions(html: string, s: Record<string, string>): string[] {
  if (!html) return []
  const has = (pattern: RegExp) => pattern.test(html)
  const suggestions: string[] = []
  if (!has(/photo|avatar|img/i)) suggestions.push(s.photo)
  if (!has(/skill|technologies|stack/i)) suggestions.push(s.skills)
  if (!has(/summary|objective|about/i)) suggestions.push(s.summary)
  if (!has(/linkedin|github|portfolio/i)) suggestions.push(s.links)
  if (has(/experience|work/i)) suggestions.push(s.expand)
  suggestions.push(s.modern, s.spacing)
  return suggestions.slice(0, 4)
}

function applyEdits(html: string, response: string): string {
  let data: { edits?: { find: string; replace: string; replace_all?: boolean }[]; error?: string }
  try {
    // Extract JSON from response (model may wrap it in markdown)
    const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/) 
    data = JSON.parse(jsonMatch ? jsonMatch[1].trim() : response.trim())
  } catch {
    throw new Error('Invalid JSON from model')
  }

  if (data.error) throw new Error(data.error)

  let updated = html
  for (const edit of data.edits ?? []) {
    const occurrences = updated.split(edit.find).length - 1
    if (occurrences === 0) throw new Error('Match not found: ' + edit.find)
    if (!edit.replace_all && occurrences > 1) throw new Error('Ambiguous match: ' + edit.find)
    updated = edit.replace_all
      ? updated.split(edit.find).join(edit.replace)
      : updated.replace(edit.find, edit.replace)
  }
  return updated
}

function makeInitialMessages(name: string): Message[] {
  return [{
    id: 1,
    role: 'assistant',
    content: `Hi! 👋 I'm your CV assistant for **${name}**. Tell me about yourself and I'll build a professional CV for you.\n\nYou can say something like:\n- **"Create a CV for a software engineer with 5 years experience"**\n- **"Add a skills section with React, TypeScript, Node.js"**\n- **"Make it more minimal and modern"**`,
  }]
}

function extractHtml(content: string): string | null {
  // Find all fenced html blocks, take the last one
  const fenced = [...content.matchAll(/```html\s*([\s\S]*?)```/gi)]
  if (fenced.length) return fenced[fenced.length - 1][1].trim()
  // Fallback: last <html>...</html>
  const inline = [...content.matchAll(/(<html[\s\S]*?<\/html>)/gi)]
  if (inline.length) return inline[inline.length - 1][1].trim()
  return null
}

const GENERATING_MARKER = '\x00GENERATING\x00'
const EDITS_APPLIED_MARKER = '\x00EDITS_APPLIED\x00'

function stripJson(content: string): string {
  let res = content
    .replace(/```html[\s\S]*?```/g, '')
    .replace(/```html[\s\S]*/g, GENERATING_MARKER)

  // Identify and mark any edit block, even if mixed with text
  const editRegex = /```(?:json)?\s*\{[\s\S]*?"edits"[\s\S]*?\}\s*```|\{[\s\S]*?"edits"[\s\S]*?\}/g
  res = res.replace(editRegex, EDITS_APPLIED_MARKER)

  return res
    .replace(/```(?:json)?[\s\S]*?```/g, '')
    .replace(/\{[\s\S]*?\}/g, '')
    .replace(/\{[\s\S]*/g, GENERATING_MARKER)
    .trim()
}

function GeneratingLabel({ label }: { label: string }) {
  return (
    <>
      <style>{`
        @keyframes shimmer { from { background-position: -100% center } to { background-position: 100% center } }
        .generating-shimmer {
          background: linear-gradient(90deg, currentColor 0%, color-mix(in srgb, currentColor 15%, transparent) 50%, currentColor 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 2s linear infinite;
        }
      `}</style>
      <em className="generating-shimmer">{label}</em>
    </>
  )
}

function renderContent(content: string, labels: { generating: string; changesApplied: string; requestCancelled: string }) {
  const lines = content.split('\n')
  const result: React.ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    // Detect markdown table (line with | and next line is separator)
    if (lines[i].includes('|') && lines[i + 1]?.match(/^\|?[\s\-|:]+\|?$/)) {
      const headers = lines[i].split('|').map(c => c.trim()).filter(Boolean)
      i += 2 // skip header + separator
      const rows: string[][] = []
      while (i < lines.length && lines[i].includes('|')) {
        rows.push(lines[i].split('|').map(c => c.trim()).filter(Boolean))
        i++
      }
      result.push(
        <div key={i} className="overflow-x-auto my-2">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr>{headers.map((h, j) => <th key={j} className="text-left px-3 py-1.5 border-b border-foreground/15 font-semibold" dangerouslySetInnerHTML={{ __html: boldify(h) }} />)}</tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className="border-b border-foreground/8 last:border-0">
                  {row.map((cell, ci) => <td key={ci} className="px-3 py-1.5" dangerouslySetInnerHTML={{ __html: boldify(cell) }} />)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      continue
    }

    const line = lines[i]
    if (line === GENERATING_MARKER) result.push(<GeneratingLabel key={i} label={labels.generating} />)
    else if (line.includes(EDITS_APPLIED_MARKER)) result.push(<em key={i} className="text-muted-foreground/80 italic font-medium">{labels.changesApplied}</em>)
    else if (line === '\x00CANCELLED\x00') result.push(<em key={i} className="text-muted-foreground/50">{labels.requestCancelled}</em>)
    else if (line.startsWith('- ')) result.push(<li key={i} className="ml-4 list-disc" dangerouslySetInnerHTML={{ __html: boldify(line.slice(2)) }} />)
    else if (line === '') result.push(<br key={i} />)
    else result.push(<p key={i} dangerouslySetInnerHTML={{ __html: boldify(line) }} />)
    i++
  }

  return result
}

function boldify(text: string) {
  return text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
}

interface Attachment {
  name: string
  type: 'image' | 'text'
  content: string // base64 for image, raw text for text files
  preview?: string // data-url for image preview
}

interface ChatViewProps {
  project: Project
  onUpdateProject: (patch: Partial<Project>) => void
  defaultModel: string
  customModels?: string[]
  backend?: 'ollama' | 'lmstudio' | 'openai' | 'anthropic'
  backendUrl?: string
  openaiKey?: string
  anthropicKey?: string
  profile?: {
    name: string
    title: string
    location: string
    website: string
    bio: string
  }
}

export function ChatView({ 
  project, onUpdateProject, defaultModel, customModels = [], 
  backend = 'ollama', backendUrl = '', openaiKey = '', anthropicKey = '',
  profile
}: ChatViewProps) {
  const { t } = useTranslation()
  const [input, setInput] = React.useState('')
  const [streaming, setStreaming] = React.useState(false)
  const [model, setModel] = React.useState(defaultModel)
  const [ollamaModels, setOllamaModels] = React.useState<string[]>([])
  const [attachments, setAttachments] = React.useState<Attachment[]>([])
  const [rawViewContent, setRawViewContent] = React.useState<string | null>(null)
  const models = [...new Set([...ollamaModels, ...customModels])]
  const bottomRef = React.useRef<HTMLDivElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const abortRef = React.useRef(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const messagesRef = React.useRef<Message[]>([])

  const messages: Message[] = project.messages.length ? project.messages : makeInitialMessages(project.name)
  messagesRef.current = messages

  React.useEffect(() => {
    if (backend === 'openai' || backend === 'anthropic') {
      setOllamaModels([]) // Local models list doesn't apply
      return
    }
    const resolvedUrl = backendUrl || (backend === 'lmstudio' ? 'http://localhost:1234' : 'http://localhost:11434')
    listModels(backend, resolvedUrl).then(m => { if (m.length) setOllamaModels(m) })
  }, [backend, backendUrl])

  // Sync model when defaultModel setting changes
  React.useEffect(() => { setModel(defaultModel) }, [defaultModel])

  const handleFiles = (files: FileList | null) => {
    if (!files) return
    Array.from(files).forEach(file => {
      const reader = new FileReader()
      if (file.type.startsWith('image/')) {
        reader.onload = () => {
          const dataUrl = reader.result as string
          const base64 = dataUrl.split(',')[1]
          setAttachments(a => [...a, { name: file.name, type: 'image', content: base64, preview: dataUrl }])
        }
        reader.readAsDataURL(file)
      } else {
        reader.onload = () => {
          setAttachments(a => [...a, { name: file.name, type: 'text', content: reader.result as string }])
        }
        reader.readAsText(file)
      }
    })
  }

  React.useLayoutEffect(() => {
    bottomRef.current?.scrollIntoView()
  }, [project.id])

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    const text = input.trim()
    if ((!text && !attachments.length) || streaming) return

    // Save images to project assets folder and get file:// paths
    const saveFile = getElectron()?.saveProjectFile
    const resolvedAttachments = await Promise.all(attachments.map(async a => {
      if (a.type !== 'image' || !saveFile) return a
      const filePath: string = await saveFile(project.id, a.name, a.content)
      return { ...a, filePath: `file://${filePath}` }
    }))

    const userMsg: Message = { id: Date.now(), role: 'user', content: text }
    const assistantId = Date.now() + 1
    const assistantMsg: Message = { id: assistantId, role: 'assistant', content: '' }
    const newMessages = [...messages, userMsg, assistantMsg]

    onUpdateProject({ messages: newMessages })
    setInput('')
    const currentAttachments = resolvedAttachments
    setAttachments([])
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    setStreaming(true)
    abortRef.current = false
    const startTime = Date.now()

    const hasHtml = !!project.html
    let systemPrompt = hasHtml
      ? SYSTEM_PROMPT_EDIT + `\n\nCurrent CV HTML (${project.html.split('\n').length} lines):\n\`\`\`html\n${project.html}\n\`\`\``
      : SYSTEM_PROMPT_INITIAL

    if (profile) {
      const profileInfo = `
User Profile Information:
- Name: ${profile.name || 'Not provided'}
- Job Title: ${profile.title || 'Not provided'}
- Location: ${profile.location || 'Not provided'}
- Website: ${profile.website || 'Not provided'}
- Bio: ${profile.bio || 'Not provided'}
`
      systemPrompt += `\n\n${profileInfo}\n\nUse the above profile information when creating or editing the CV if it helps fulfill the user's request.`
    }

    // Build text content: append any text-file attachments inline + image data URLs so AI can embed them in HTML
    const textFiles = currentAttachments.filter(a => a.type === 'text')
    const imageFiles = currentAttachments.filter(a => a.type === 'image')
    const fullText = [
      text,
      ...textFiles.map(f => `[File: ${f.name}]\n${f.content}`),
      ...imageFiles.map(f => `[Image attached: ${f.name}]\nYou MUST add this image to the CV using EXACTLY this src as a data URL: "${f.preview}"\nUse it as: <img src="${f.preview}" ...>`),
      ...(imageFiles.length ? ['IMPORTANT: Because images are being added, output the FULL updated HTML in a ```html block.'] : []),
    ].filter(Boolean).join('\n\n')

    const history = [
      { role: 'system' as const, content: systemPrompt },
      ...[...messages, userMsg].map(m => ({
        role: m.role,
        content: m.id === userMsg.id ? fullText : m.content,
        ...(m.id === userMsg.id && imageFiles.length ? { images: imageFiles.map(f => f.content) } : {}),
      }))
    ]

    const resolvedUrl = backendUrl || (backend === 'lmstudio' ? 'http://localhost:1234' : 'http://localhost:11434')
    const keys = { openai: openaiKey, anthropic: anthropicKey }

    let fullContent = ''
    try {
      for await (const chunk of streamChat(history, model, backend, resolvedUrl, keys, abortRef)) {
        fullContent += chunk
        onUpdateProject({
          messages: messagesRef.current.map(m => m.id === assistantId ? { ...m, content: fullContent } : m)
        })
      }
      if (abortRef.current) return      // Full HTML replacement
      const newHtml = extractHtml(fullContent)
      if (newHtml) {
        onUpdateProject({ html: newHtml })
      } else if (hasHtml) {
        // Search/replace edit mode with retry
        let currentHtml = project.html
        let retryHistory = [...history]
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const patched = applyEdits(currentHtml, fullContent)
            if (patched !== currentHtml) onUpdateProject({ html: patched })
            break
          } catch (err) {
            if (attempt === 2) break
            retryHistory = [...retryHistory, { role: 'assistant' as const, content: fullContent }, { role: 'user' as const, content: `ERROR: ${(err as Error).message}` }]
            let retryContent = ''
            for await (const chunk of streamChat(retryHistory, model, backend, resolvedUrl, keys)) {
              retryContent += chunk
            }
            fullContent = retryContent
          }
        }
      }
    } catch (e) {
      onUpdateProject({
        messages: newMessages.map(m => m.id === assistantId
          ? { ...m, content: `⚠️ ${e instanceof Error ? e.message : 'Failed to connect to AI'}` }
          : m
        )
      })
    } finally {
      const duration = Date.now() - startTime
      const cancelledContent = abortRef.current
        ? (fullContent ? `${fullContent}\n\n\x00CANCELLED\x00` : '\x00CANCELLED\x00')
        : null
      onUpdateProject({
        messages: messagesRef.current.map(m => m.id === assistantId
          ? { ...m, duration, ...(cancelledContent ? { content: cancelledContent } : {}) }
          : m
        )
      })
      setStreaming(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send() }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`
  }

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
          {messages.map(msg => (
            msg.role === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="bg-foreground/8 text-foreground text-sm px-4 py-2.5 rounded-2xl max-w-[75%] leading-relaxed select-text cursor-text">
                  {msg.content}
                </div>
              </div>
            ) : (
              <div key={msg.id} className="bg-background border border-foreground/10 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 text-sm text-foreground leading-relaxed space-y-1">
                  {msg.content === '' && streaming
                    ? <span className="inline-block w-2 h-4 bg-foreground/40 animate-pulse rounded-sm" />
                    : renderContent(stripJson(msg.content), {
                        generating: t('generatingDocument'),
                        changesApplied: t('changesApplied'),
                        requestCancelled: t('requestCancelled'),
                      })
                  }
                </div>
                <div className="px-4 py-2.5 border-t border-foreground/8 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {!stripJson(msg.content).includes(EDITS_APPLIED_MARKER) && (
                      <button onClick={() => { navigator.clipboard.writeText(msg.content); toast(t('copied')) }} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                        <Copy className="size-3" /> {t('copy')}
                      </button>
                    )}
                    {import.meta.env.DEV && (
                      <button onClick={() => setRawViewContent(msg.content)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                        <Code className="size-3" /> Raw
                      </button>
                    )}
                  </div>
                  {msg.duration != null && (
                    <span className="text-xs text-muted-foreground/50">
                      {msg.duration < 1000 ? `${msg.duration}ms` : `${(msg.duration / 1000).toFixed(1)}s`}
                    </span>
                  )}
                </div>
              </div>
            )
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="flex-shrink-0 px-4 pb-4">
        <div className="max-w-2xl mx-auto">
          {!streaming && project.html && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {getSuggestions(project.html, {
                  photo: t('suggestionPhoto'), skills: t('suggestionSkills'),
                  summary: t('suggestionSummary'), links: t('suggestionLinks'),
                  expand: t('suggestionExpand'), modern: t('suggestionModern'),
                  spacing: t('suggestionSpacing'),
                }).map(s => (
                <button
                  key={s}
                  onClick={() => { setInput(s); textareaRef.current?.focus() }}
                  className="text-xs px-3 py-1.5 rounded-full border border-foreground/10 text-foreground/60 hover:text-foreground hover:border-foreground/25 hover:bg-foreground/5 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <div className="bg-background border border-foreground/10 rounded-2xl shadow-sm overflow-hidden">
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 px-3 pt-3">
                {attachments.map((a, i) => (
                  <div key={i} className="relative flex items-center gap-1.5 bg-foreground/5 rounded-lg px-2 py-1 text-xs text-foreground/70 max-w-[160px]">
                    {a.type === 'image'
                      ? <img src={a.preview} className="size-5 rounded object-cover flex-shrink-0" />
                      : <Paperclip className="size-3 flex-shrink-0" />
                    }
                    <span className="truncate">{a.name}</span>
                    <button onClick={() => setAttachments(att => att.filter((_, j) => j !== i))} className="ml-0.5 text-foreground/40 hover:text-foreground transition-colors flex-shrink-0">
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files) }}
              onDragOver={e => e.preventDefault()}
              placeholder={t('chatPlaceholder')}
              rows={2}
              disabled={streaming}
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 resize-none outline-none px-4 pt-3.5 pb-2 leading-relaxed min-h-[72px] disabled:opacity-60"
            />
            <div className="flex items-center justify-between px-3 pb-3">
              <div className="flex items-center gap-1">
                <input ref={fileInputRef} type="file" multiple accept="image/*,.txt,.md,.csv,.json,.pdf" className="hidden" onChange={e => { handleFiles(e.target.files); e.target.value = '' }} />
                <button onClick={() => fileInputRef.current?.click()} className="size-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors">
                  <Folder className="size-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                {models.length > 1 ? (
                  <select value={model} onChange={e => setModel(e.target.value)} className="text-xs text-muted-foreground/60 bg-transparent outline-none cursor-pointer hover:text-foreground transition-colors">
                    {models.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                ) : (
                  <span className="text-xs text-muted-foreground/50 flex items-center gap-1">
                    {model} <ChevronDown className="size-3" />
                  </span>
                )}
                <button
                  onClick={() => streaming ? (abortRef.current = true) : void send()}
                  disabled={!streaming && (!input.trim() && !attachments.length)}
                  className="size-7 rounded-full flex items-center justify-center bg-foreground text-background transition-all disabled:opacity-25 hover:opacity-80 disabled:cursor-not-allowed"
                >
                  {streaming ? <span className="size-2.5 rounded-sm bg-background" /> : <ArrowUp className="size-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={!!rawViewContent} onOpenChange={open => !open && setRawViewContent(null)}>
        <DialogContent className="sm:max-w-3xl h-[80vh] flex flex-col gap-0 p-0">
          <DialogHeader className="p-4 border-b">
            <DialogTitle>{t('rawLlmResponse')}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 p-4">
            <pre className="text-xs font-mono whitespace-pre-wrap break-words leading-relaxed select-text">
              {rawViewContent}
            </pre>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  )
}
