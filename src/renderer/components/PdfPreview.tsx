import * as React from 'react'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.mjs', import.meta.url).toString()

export function PdfPreview({ base64 }: { base64: string }) {
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!base64 || !containerRef.current) return
    const container = containerRef.current
    container.innerHTML = ''
    let cancelled = false

    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0))

    pdfjsLib.getDocument({ data: bytes }).promise.then(async pdf => {
      for (let i = 1; i <= pdf.numPages; i++) {
        if (cancelled) return
        const page = await pdf.getPage(i)
        const viewport = page.getViewport({ scale: 1.5 })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        canvas.style.width = '100%'
        canvas.style.display = 'block'
        canvas.style.marginBottom = '8px'
        container.appendChild(canvas)
        await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise
      }
    })

    return () => { cancelled = true; container.innerHTML = '' }
  }, [base64])

  return <div ref={containerRef} className="w-full h-full overflow-y-auto p-2 bg-foreground/5" />
}
