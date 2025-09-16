import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/templates – Return all quotation templates with their items.
 */
export async function GET() {
  const templates = await prisma.quotationTemplate.findMany({ include: { items: true } });
  return NextResponse.json(templates);
}

/**
 * POST /api/templates – Create a new quotation template.  Expects
 * `name`, optional `description`, `priceBookId` and an array of
 * `items` with `componentId` and `quantity`.
 */
export async function POST(req: Request) {
  const body = await req.json();
  try {
    const { name, description, priceBookId, items } = body;
    const template = await prisma.quotationTemplate.create({
      data: {
        name,
        description,
        priceBookId,
        items: {
          create: Array.isArray(items)
            ? items.map((i: any) => ({ componentId: i.componentId, quantity: i.quantity }))
            : [],
        },
      },
      include: { items: true },
    });
    return NextResponse.json(template, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error creating template' }, { status: 500 });
  }
}