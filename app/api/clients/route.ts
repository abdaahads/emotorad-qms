import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/clients – Return all clients including their contacts.
 */
export async function GET() {
  const clients = await prisma.client.findMany({ include: { contacts: true } });
  return NextResponse.json(clients);
}

/**
 * POST /api/clients – Create a new client.  Expects a JSON body with
 * `name`, `email`, `phone`, `address` and optionally `contacts` as an
 * array of objects with `name`, `email` and `phone`.  Returns the
 * created client on success.
 */
export async function POST(req: Request) {
  const body = await req.json();
  try {
    const { name, email, phone, address, contacts } = body;
    const client = await prisma.client.create({
      data: {
        name,
        email,
        phone,
        address,
        contacts: {
          create: Array.isArray(contacts)
            ? contacts.map((c: any) => ({ name: c.name, email: c.email, phone: c.phone }))
            : [],
        },
      },
      include: { contacts: true },
    });
    return NextResponse.json(client, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error creating client' }, { status: 500 });
  }
}