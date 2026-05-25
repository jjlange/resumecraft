import { getElectron } from '../electron-api'
import { toast } from 'sonner'

export async function downloadPdf(html: string, filename: string) {
  const electron = getElectron()
  if (!electron) return

  const tid = toast.loading('Generating PDF...')

  try {
    const b64 = await electron.printToPdf(html)
    toast.dismiss(tid)
    
    const { filePath, canceled } = await electron.showSaveDialog({ defaultPath: `${filename}.pdf` })
    
    if (!canceled && filePath) {
      const sid = toast.loading('Saving PDF...')
      await electron.saveFile({ filePath, base64: b64 })
      toast.success('PDF saved successfully', { id: sid })
    }
  } catch (err) {
    toast.error('Failed to generate or save PDF', { id: tid })
    console.error('Failed to save PDF:', err)
  }
}

export function toExportFilename(name: string) {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const title = name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('_')
  return `${title}_${date}`
}
