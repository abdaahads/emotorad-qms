import { generateQuotationPdf } from '@/utils/pdf';
import { sendQuotationEmail } from '@/utils/email';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

/**
 * POST /api/quotations/[id]/send – Send a quotation to a recipient via email.
 * Expects a JSON body with:
 *   to: string        – recipient email address
 *   type: string      – 'external' or 'internal'
 *   markup: number    – percentage markup when type='internal'
 *   message: string   – plain text message body
 */
export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const id = parseInt(params.id, 10);
  const body = await req.json();
  const { to, type, markup, message } = body;
  try {
    const pdf = await generateQuotationPdf(id, type === 'internal', markup ?? 0);
    await sendQuotationEmail(to, `Quotation ${id}`, message ?? '', pdf);
    return NextResponse.json({ message: 'Email sent' });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error sending email' }, { status: 500 });
  }
}