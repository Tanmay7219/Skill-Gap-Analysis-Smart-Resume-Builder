import { api } from '../services/api'

const MAX_FILE_SIZE = 10 * 1024 * 1024

async function extractPdf(file) {
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ])
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default

  const loadingTask = pdfjs.getDocument({ data: await file.arrayBuffer() })
  const pdf = await loadingTask.promise
  try {
    const pages = []
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber)
      const content = await page.getTextContent()
      pages.push(content.items.map((item) => ('str' in item ? item.str : '')).join(' '))
    }
    const text = pages.join('\n').trim()
    if (!text) throw new Error('This PDF contains no selectable text. Scanned-image PDFs are not supported yet.')
    return text
  } finally {
    await loadingTask.destroy()
  }
}

async function extractDocx(file) {
  const mammoth = await import('mammoth/mammoth.browser.js')
  const result = await mammoth.default.extractRawText({ arrayBuffer: await file.arrayBuffer() })
  const text = result.value.trim()
  if (!text) throw new Error('No readable text was found in this DOCX file.')
  return text
}

export async function extractResumeText(file) {
  if (file.size > MAX_FILE_SIZE) throw new Error('Choose a resume smaller than 10 MB.')

  const extension = file.name.toLowerCase().split('.').pop()
  if (extension === 'pdf' || file.type === 'application/pdf') return extractPdf(file)
  if (extension === 'doc' || file.type === 'application/msword') {
    const { text } = await api.extractLegacyDoc(file)
    if (!text?.trim()) throw new Error('No readable text was found in this DOC file.')
    return text.trim()
  }
  if (extension === 'docx' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return extractDocx(file)
  }
  throw new Error('Choose a PDF or DOCX resume.')
}
