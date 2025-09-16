import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUnitPrice } from '@/utils/pricing';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

/**
 * GET /api/quotations/[id] – Fetch a single quotation with items, client and price book.
 */
export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  const quotation = await prisma.quotation.findUnique({
    where: { id },
    include: { items: true, client: true, priceBook: true },
  });
  if (!quotation) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(quotation);
}

/**
 * PUT /api/quotations/[id] – Update a quotation and its items.
 * Accepts a JSON body with `status`, `notes`, `priceBookId` and an
 * array of `items` (each with id, componentId, quantity and optional
 * description).  Items are replaced in the update transaction.  Unit
 * prices are recalculated based on the updated quantity and price
 * book.
 */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const id = parseInt(params.id, 10);
  const body = await req.json();
  try {
    const { status, notes, priceBookId, items } = body;
    let total = 0;
    const processed = await Promise.all(
      items.map(async (item: any) => {
        const unitPrice = await getUnitPrice(item.componentId, priceBookId, item.quantity);
        const totalPrice = unitPrice * item.quantity;
        total += totalPrice;
        return {
          componentId: item.componentId,
          description: item.description ?? null,
          quantity: item.quantity,
          unitPrice,
          totalPrice,
        };
      }),
    );
    const quotation = await prisma.quotation.update({
      where: { id },
      data: {
        status,
        notes,
        priceBookId,
        total,
        items: {
          deleteMany: {},
          create: processed,
        },
      },
      include: { items: true },
    });
    return NextResponse.json(quotation);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error updating quotation' }, { status: 500 });
  }
}

/**
 * DELETE /api/quotations/[id] – Remove a quotation and its items.
 */
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const id = parseInt(params.id, 10);
  try {
    await prisma.quotation.delete({ where: { id } });
    return NextResponse.json({ message: 'Deleted' });
  } catch (err) {
    return NextResponse.json({ error: 'Error deleting quotation' }, { status: 500 });
  }
}