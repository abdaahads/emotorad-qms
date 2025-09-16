import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/components/[id] – Fetch a single component by ID.
 */
export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  const component = await prisma.component.findUnique({ where: { id } });
  if (!component) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(component);
}

/**
 * PUT /api/components/[id] – Update an existing component.  Accepts
 * partial fields and returns the updated component.
 */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  const data = await req.json();
  try {
    const component = await prisma.component.update({ where: { id }, data });
    return NextResponse.json(component);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error updating component' }, { status: 500 });
  }
}

/**
 * DELETE /api/components/[id] – Delete the specified component.
 */
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  try {
    await prisma.component.delete({ where: { id } });
    return NextResponse.json({ message: 'Deleted' });
  } catch (err) {
    return NextResponse.json({ error: 'Error deleting component' }, { status: 500 });
  }
}