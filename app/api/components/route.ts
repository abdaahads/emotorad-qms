import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/components – Return all components.
 */
export async function GET() {
  const components = await prisma.component.findMany();
  return NextResponse.json(components);
}

/**
 * POST /api/components – Create a new component.  Expects
 * `{ code, name, cost, specs }` in the request body.  Specs should
 * be either `null` or a valid JSON object.  Returns the created
 * component on success.
 */
export async function POST(req: Request) {
  const body = await req.json();
  try {
    const { code, name, cost, specs } = body;
    const component = await prisma.component.create({
      data: {
        code,
        name,
        cost,
        specs: specs ?? null,
      },
    });
    return NextResponse.json(component, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error creating component' }, { status: 500 });
  }
}