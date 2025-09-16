import { generateQuotationPdf } from '@/utils/pdf';
import { NextResponse } from 'next/server';

/**
 * GET /api/quotations/[id]/export – Generate a PDF for a quotation.
 * Query parameters:
 *   type=external|internal – whether to produce an external or internal PDF (default: external)
 *   markup=number          – percentage markup applied to unit prices when type=internal (default: 0)
 */
export async function GET(
  req: Request,
  { params }: { params: { id: string } },
) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') ?? 'external';
  const markup = parseFloat(searchParams.get('markup') ?? '0');
  const internal = type === 'internal';
  const id = parseInt(params.id, 10);
  try {
    const pdf = await generateQuotationPdf(id, internal, markup);
    return new NextResponse(pdf, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="quotation-${id}.pdf"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error generating PDF' }, { status: 500 });
  }
}