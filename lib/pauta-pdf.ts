import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFImage, type PDFPage } from 'pdf-lib'

export type PautaPdfData = {
  institution: string
  title: string
  details: string[]
  issuedOn: string
  footer: string
  passMark: number
  subjects: { code: string; name: string }[]
  rows: { fullName: string; studentCode: string; enrollmentNumber: string; values: (number | null)[] }[]
}

type Fonts = { regular: PDFFont; bold: PDFFont }

const LOGO_PATH = path.join(process.cwd(), 'public', 'images', 'ispoteclogo.png')

const PAGE_WIDTH = 842
const PAGE_HEIGHT = 595
const MARGIN = 36
const INDEX_WIDTH = 24
const NAME_WIDTH = 210
const CODE_WIDTH = 80
const NUMBER_WIDTH = 96
const MAX_SUBJECT_WIDTH = 72
const HEADER_ROW_HEIGHT = 24
const ROW_HEIGHT = 17
const FOOTER_RESERVE = 44

const NAVY = rgb(0.043, 0.122, 0.227)
const MUTED = rgb(0.29, 0.35, 0.44)
const FAIL = rgb(0.71, 0, 0.1)
const RULE = rgb(0.82, 0.86, 0.92)
const WHITE = rgb(1, 1, 1)

function fixedColumnsWidth() {
  return INDEX_WIDTH + NAME_WIDTH + CODE_WIDTH + NUMBER_WIDTH
}

function subjectsStartX() {
  return MARGIN + fixedColumnsWidth()
}

function fit(text: string, font: PDFFont, size: number, maxWidth: number) {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text
  let trimmed = text
  while (trimmed.length > 1 && font.widthOfTextAtSize(`${trimmed}…`, size) > maxWidth) {
    trimmed = trimmed.slice(0, -1)
  }
  return `${trimmed}…`
}

function drawHeader(page: PDFPage, data: PautaPdfData, logo: PDFImage, fonts: Fonts) {
  const top = PAGE_HEIGHT - MARGIN
  const logoHeight = 50
  const logoWidth = logo.width * (logoHeight / logo.height)
  page.drawImage(logo, { x: MARGIN, y: top - logoHeight, width: logoWidth, height: logoHeight })

  const textX = MARGIN + logoWidth + 14
  page.drawText(data.institution, { x: textX, y: top - 12, size: 12, font: fonts.bold, color: NAVY })
  page.drawText(data.title, { x: textX, y: top - 30, size: 16, font: fonts.bold, color: NAVY })
  data.details.forEach((line, index) => {
    page.drawText(line, { x: textX, y: top - 46 - index * 12, size: 9, font: fonts.regular, color: MUTED })
  })

  const issued = `Emitida em ${data.issuedOn}`
  page.drawText(issued, {
    x: PAGE_WIDTH - MARGIN - fonts.regular.widthOfTextAtSize(issued, 8),
    y: top - 12,
    size: 8,
    font: fonts.regular,
    color: MUTED,
  })

  const ruleY = top - 46 - (data.details.length - 1) * 12 - 12
  page.drawLine({
    start: { x: MARGIN, y: ruleY },
    end: { x: PAGE_WIDTH - MARGIN, y: ruleY },
    thickness: 1,
    color: NAVY,
  })
  return ruleY - 14
}

function drawTableHeader(page: PDFPage, y: number, data: PautaPdfData, fonts: Fonts, subjectWidth: number) {
  const tableWidth = fixedColumnsWidth() + subjectWidth * data.subjects.length
  page.drawRectangle({
    x: MARGIN,
    y: y - HEADER_ROW_HEIGHT,
    width: tableWidth,
    height: HEADER_ROW_HEIGHT,
    color: NAVY,
  })

  const baseline = y - 16
  const label = { size: 8, font: fonts.bold, color: WHITE }
  page.drawText('Nº', { x: MARGIN + 4, y: baseline, ...label })
  page.drawText('Estudante', { x: MARGIN + INDEX_WIDTH, y: baseline, ...label })
  page.drawText('Código', { x: MARGIN + INDEX_WIDTH + NAME_WIDTH + 4, y: baseline, ...label })
  page.drawText('Nº matrícula', { x: MARGIN + INDEX_WIDTH + NAME_WIDTH + CODE_WIDTH + 4, y: baseline, ...label })

  data.subjects.forEach((subject, index) => {
    const columnX = subjectsStartX() + index * subjectWidth
    const text = fit(subject.code, fonts.bold, 8, subjectWidth - 8)
    const textWidth = fonts.bold.widthOfTextAtSize(text, 8)
    page.drawText(text, { x: columnX + subjectWidth - textWidth - 6, y: baseline, ...label })
  })

  return y - HEADER_ROW_HEIGHT
}

function drawRow(
  page: PDFPage,
  y: number,
  index: number,
  row: PautaPdfData['rows'][number],
  data: PautaPdfData,
  fonts: Fonts,
  subjectWidth: number,
) {
  const baseline = y - 12
  const tableWidth = fixedColumnsWidth() + subjectWidth * data.subjects.length
  page.drawLine({
    start: { x: MARGIN, y: y - ROW_HEIGHT },
    end: { x: MARGIN + tableWidth, y: y - ROW_HEIGHT },
    thickness: 0.5,
    color: RULE,
  })

  page.drawText(String(index), { x: MARGIN + 4, y: baseline, size: 8, font: fonts.regular, color: MUTED })
  page.drawText(fit(row.fullName, fonts.regular, 9, NAME_WIDTH - 8), {
    x: MARGIN + INDEX_WIDTH,
    y: baseline,
    size: 9,
    font: fonts.regular,
    color: NAVY,
  })
  page.drawText(row.studentCode, {
    x: MARGIN + INDEX_WIDTH + NAME_WIDTH + 4,
    y: baseline,
    size: 8,
    font: fonts.regular,
    color: MUTED,
  })
  page.drawText(row.enrollmentNumber, {
    x: MARGIN + INDEX_WIDTH + NAME_WIDTH + CODE_WIDTH + 4,
    y: baseline,
    size: 8,
    font: fonts.regular,
    color: MUTED,
  })

  row.values.forEach((value, column) => {
    const columnX = subjectsStartX() + column * subjectWidth
    const text = value === null ? '—' : value.toFixed(1)
    const textWidth = fonts.regular.widthOfTextAtSize(text, 9)
    page.drawText(text, {
      x: columnX + subjectWidth - textWidth - 6,
      y: baseline,
      size: 9,
      font: fonts.regular,
      color: value !== null && value < data.passMark ? FAIL : NAVY,
    })
  })

  return y - ROW_HEIGHT
}

function drawLegendAndSignatures(page: PDFPage, y: number, data: PautaPdfData, fonts: Fonts) {
  let cursor = y - 8
  page.drawText('Legenda das disciplinas', { x: MARGIN, y: cursor, size: 8, font: fonts.bold, color: NAVY })
  cursor -= 12
  for (const subject of data.subjects) {
    page.drawText(`${subject.code} — ${subject.name}`, {
      x: MARGIN,
      y: cursor,
      size: 7.5,
      font: fonts.regular,
      color: MUTED,
    })
    cursor -= 11
  }

  cursor -= 26
  const signatureLines = ['Docente responsável: ______________________________', 'Director(a) Académico(a): __________________________']
  for (const line of signatureLines) {
    page.drawText(line, { x: MARGIN, y: cursor, size: 9, font: fonts.regular, color: NAVY })
    cursor -= 26
  }
}

function drawFooter(page: PDFPage, footer: string, pageNumber: number, pageCount: number, fonts: Fonts) {
  const label = `Página ${pageNumber} de ${pageCount}`
  page.drawText(footer, { x: MARGIN, y: 20, size: 7, font: fonts.regular, color: MUTED })
  page.drawText(label, {
    x: PAGE_WIDTH - MARGIN - fonts.regular.widthOfTextAtSize(label, 7),
    y: 20,
    size: 7,
    font: fonts.regular,
    color: MUTED,
  })
}

export async function buildPautaPdf(data: PautaPdfData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  const fonts: Fonts = {
    regular: await pdf.embedFont(StandardFonts.Helvetica),
    bold: await pdf.embedFont(StandardFonts.HelveticaBold),
  }
  const logo = await pdf.embedPng(await readFile(LOGO_PATH))

  const available = PAGE_WIDTH - MARGIN * 2 - fixedColumnsWidth()
  const subjectWidth = data.subjects.length > 0 ? Math.min(MAX_SUBJECT_WIDTH, available / data.subjects.length) : 0

  const pages: PDFPage[] = []
  const startPage = () => {
    const page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT])
    pages.push(page)
    return { page, y: drawTableHeader(page, drawHeader(page, data, logo, fonts), data, fonts, subjectWidth) }
  }

  let { page, y } = startPage()
  data.rows.forEach((row, index) => {
    if (y - ROW_HEIGHT < FOOTER_RESERVE) {
      ;({ page, y } = startPage())
    }
    y = drawRow(page, y, index + 1, row, data, fonts, subjectWidth)
  })

  const closingHeight = 24 + data.subjects.length * 11 + 26 + 2 * 26
  if (y - closingHeight < FOOTER_RESERVE) {
    ;({ page, y } = startPage())
  }
  drawLegendAndSignatures(page, y, data, fonts)

  pages.forEach((current, index) => drawFooter(current, data.footer, index + 1, pages.length, fonts))
  return pdf.save()
}
