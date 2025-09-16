import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/pricebooks/[id] – Fetch a price book including tier prices.
 */
export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  const book = await prisma.priceBook.findUnique({
    where: { id },
    include: { tierPrices: true },
  });
  if (!book) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(book);
}

/**
 * PUT /api/pricebooks/[id] – Update the name or currency of a price book.
 */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  const data = await req.json();
  try {
    const book = await prisma.priceBook.update({ where: { id }, data });
    return NextResponse.json(book);
  } catch (err) {
    return NextResponse.json({ error: 'Error updating price book' }, { status: 500 });
  }
}

/**
 * DELETE /api/pricebooks/[id] – Delete a price book.  This will
 * cascade delete tier prices via Prisma relations.
 */
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  try {
    await prisma.priceBook.delete({ where: { id } });
    return NextResponse.json({ message: 'Deleted' });
  } catch (err) {
    return NextResponse.json({ error: 'Error deleting price book' }, { status: 500 });
  }
}