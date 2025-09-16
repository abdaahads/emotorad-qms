import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/templates/[id] – Fetch a single template with its items.
 */
export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  const template = await prisma.quotationTemplate.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!template) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(template);
}

/**
 * PUT /api/templates/[id] – Update a template and replace its items.
 */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  const body = await req.json();
  try {
    const { name, description, items } = body;
    const updated = await prisma.quotationTemplate.update({
      where: { id },
      data: {
        name,
        description,
        items: {
          deleteMany: {},
          create: Array.isArray(items)
            ? items.map((i: any) => ({ componentId: i.componentId, quantity: i.quantity }))
            : [],
        },
      },
      include: { items: true },
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error updating template' }, { status: 500 });
  }
}

/**
 * DELETE /api/templates/[id] – Delete a template and its items.
 */
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  try {
    await prisma.quotationTemplate.delete({ where: { id } });
    return NextResponse.json({ message: 'Deleted' });
  } catch (err) {
    return NextResponse.json({ error: 'Error deleting template' }, { status: 500 });
  }
}