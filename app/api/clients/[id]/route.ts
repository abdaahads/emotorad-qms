import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/clients/[id] – Fetch a single client with contacts.
 */
export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  const client = await prisma.client.findUnique({ where: { id }, include: { contacts: true } });
  if (!client) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(client);
}

/**
 * PUT /api/clients/[id] – Update an existing client and replace its contacts.
 * Accepts a JSON body with the fields present on the client and a
 * `contacts` array.  Existing contacts are deleted before new ones
 * are created to simplify the update logic.
 */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  const data = await req.json();
  try {
    const { name, email, phone, address, contacts } = data;
    const updated = await prisma.client.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        contacts: {
          deleteMany: {},
          create: Array.isArray(contacts)
            ? contacts.map((c: any) => ({ name: c.name, email: c.email, phone: c.phone }))
            : [],
        },
      },
      include: { contacts: true },
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error updating client' }, { status: 500 });
  }
}

/**
 * DELETE /api/clients/[id] – Delete the specified client along with its
 * contacts.
 */
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const id = parseInt(params.id, 10);
  try {
    await prisma.client.delete({ where: { id } });
    return NextResponse.json({ message: 'Deleted' });
  } catch (err) {
    return NextResponse.json({ error: 'Error deleting client' }, { status: 500 });
  }
}