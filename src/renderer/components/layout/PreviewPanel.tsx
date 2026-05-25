import React from 'react'
import { FileText } from 'lucide-react'
import { PdfPreview } from '../PdfPreview'
import { getElectron } from '../../electron-api'

interface Props { html: string | null }

export function PreviewPanel({ html }: Props) {
  const [pdfBase64, setPdfBase64] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [zoom, setZoom] = React.useState(100)
  const zoomRef = React.useRef(100)
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const oldZoom = zoomRef.current
      const newZoom = Math.min(200, Math.max(100, oldZoom - e.deltaY * 0.5))
      if (newZoom === oldZoom) return
      const rect = el.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top
      const contentX = (el.scrollLeft + mouseX) / (oldZoom / 100)
      const contentY = (el.scrollTop + mouseY) / (oldZoom / 100)
      zoomRef.current = newZoom
      setZoom(newZoom)
      requestAnimationFrame(() => {
        el.scrollLeft = contentX * (newZoom / 100) - mouseX
        el.scrollTop = contentY * (newZoom / 100) - mouseY
      })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const dragRef = React.useRef<{ x: number; y: number; sl: number; st: number } | null>(null)
  const onMouseDown = (e: React.MouseEvent) => {
    if (zoom === 100 || e.button !== 0) return
    dragRef.current = { x: e.clientX, y: e.clientY, sl: containerRef.current!.scrollLeft, st: containerRef.current!.scrollTop }
    e.preventDefault()
  }
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current) return
    containerRef.current!.scrollLeft = dragRef.current.sl - (e.clientX - dragRef.current.x)
    containerRef.current!.scrollTop = dragRef.current.st - (e.clientY - dragRef.current.y)
  }
  const onMouseUp = () => { dragRef.current = null }

  React.useEffect(() => {
    if (!html) { setPdfBase64(null); return }
    const printToPdf = getElectron()?.printToPdf
    if (!printToPdf) return
    setLoading(true)
    printToPdf(html).then((base64: string) => setPdfBase64(base64)).finally(() => setLoading(false))
  }, [html])

  if (!html) return (
    <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center px-4">
      <div className="size-9 rounded-xl bg-foreground/5 flex items-center justify-center mb-1">
        <FileText className="size-4 text-muted-foreground/40" />
      </div>
      <p className="text-xs font-medium text-foreground/50">Preview currently unavailable</p>
    </div>
  )

  return (
    <div className="flex-1 relative">
      <div ref={containerRef} className="absolute inset-0 overflow-auto" onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp} style={{ cursor: 'default' }}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60 z-10">
            <span className="text-xs text-muted-foreground animate-pulse">Rendering PDF…</span>
          </div>
        )}
        <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left', width: '100%', height: '100%' }}>
          {pdfBase64
            ? <PdfPreview base64={pdfBase64} />
            : <iframe srcDoc={html} className="w-full h-full border-0" sandbox="allow-same-origin allow-scripts" title="CV Preview" />
          }
        </div>
      </div>
      <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 bg-background/90 backdrop-blur border border-foreground/10 rounded-lg shadow-sm px-1 py-0.5">
        <button onClick={() => { const z = Math.max(100, Math.floor(zoomRef.current / 10) * 10 - (zoomRef.current % 10 === 0 ? 10 : 0)); zoomRef.current = z; setZoom(z) }} className="size-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors text-sm font-medium">−</button>
        <span className="text-xs text-foreground/60 w-10 text-center tabular-nums">{Math.round(zoom)}%</span>
        <button onClick={() => { const z = Math.min(200, Math.ceil(zoomRef.current / 10) * 10 + (zoomRef.current % 10 === 0 ? 10 : 0)); zoomRef.current = z; setZoom(z) }} className="size-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors text-sm font-medium">+</button>
      </div>
    </div>
  )
}
