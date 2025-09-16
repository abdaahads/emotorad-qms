import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/pricebooks – Return all price books.
 */
export async function GET() {
  const books = await prisma.priceBook.findMany();
  return NextResponse.json(books);
}

/**
 * POST /api/pricebooks – Create a new price book.  Expects `name`
 * and `currency` in the request body.
 */
export async function POST(req: Request) {
  const body = await req.json();
  try {
    const { name, currency } = body;
    const book = await prisma.priceBook.create({ data: { name, currency } });
    return NextResponse.json(book, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error creating price book' }, { status: 500 });
  }
}