import React from 'react'
import { Download } from 'lucide-react'
import { downloadPdf, toExportFilename } from '../../lib/downloadPdf'

interface Props { html: string | null; name: string }

export function PreviewDownloadButton({ html, name }: Props) {
  return (
    <button
      style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      onClick={() => html && downloadPdf(html, toExportFilename(name))}
      disabled={!html}
      className="size-6 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/8 transition-colors disabled:opacity-30 disabled:pointer-events-none"
      title="Download PDF"
    >
      <Download className="size-3.5" />
    </button>
  )
}
