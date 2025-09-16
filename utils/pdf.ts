import PDFDocument from 'pdfkit';
import { prisma } from '@/lib/prisma';

/**
 * Generate a PDF representation of a quotation.  The returned buffer can be
 * streamed directly to the browser or attached to an email.  The layout is
 * deliberately simple but can be extended to include branding, footers, etc.
 *
 * When `internal` is true the function applies an optional percentage markup
 * to each line item.  External exports always use the stored unit price.
 *
 * @param id         The quotation ID
 * @param internal   Whether to generate an internal export
 * @param markup     Percentage markup applied to each unit price when internal
 */
export async function generateQuotationPdf(
  id: number,
  internal: boolean = false,
  markup: number = 0,
): Promise<Buffer> {
  const quotation = await prisma.quotation.findUnique({
    where: { id },
    include: {
      items: { include: { component: true } },
      client: true,
      priceBook: true,
    },
  });
  if (!quotation) {
    throw new Error('Quotation not found');
  }
  const doc = new PDFDocument({ margin: 50 });
  const buffers: Uint8Array[] = [];
  doc.on('data', buffers.push.bind(buffers));
  doc.on('end', () => {});

  // Header
  doc.fontSize(20).text(`Quotation ${quotation.number}`, { align: 'center' });
  doc.moveDown();
  doc.fontSize(12);
  doc.text(`Date: ${quotation.date.toDateString()}`);
  doc.text(`Client: ${quotation.client.name}`);
  doc.text(`Currency: ${quotation.currency}`);
  if (quotation.notes) {
    doc.moveDown();
    doc.text(`Notes: ${quotation.notes}`);
  }
  doc.moveDown();

  // Table header
  const tableTop = doc.y;
  const col1 = 50;
  const col2 = 230;
  const col3 = 330;
  const col4 = 430;
  doc.font('Helvetica-Bold');
  doc.text('Item', col1, tableTop);
  doc.text('Quantity', col2, tableTop);
  doc.text('Unit Price', col3, tableTop);
  doc.text('Total', col4, tableTop);
  doc.font('Helvetica');
  let y = tableTop + 20;
  let grandTotal = 0;
  quotation.items.forEach((item) => {
    const effectiveUnit = internal
      ? item.unitPrice * (1 + markup / 100)
      : item.unitPrice;
    const lineTotal = effectiveUnit * item.quantity;
    grandTotal += lineTotal;
    doc.text(item.component.name, col1, y);
    doc.text(String(item.quantity), col2, y);
    doc.text(effectiveUnit.toFixed(2), col3, y);
    doc.text(lineTotal.toFixed(2), col4, y);
    y += 20;
  });
  doc.moveDown();
  doc.font('Helvetica-Bold');
  doc.text(`Grand Total: ${grandTotal.toFixed(2)}`, { align: 'right' });

  doc.end();
  return new Promise((resolve) => {
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers.map((b) => Buffer.from(b)));
      resolve(pdfData);
    });
  });
}