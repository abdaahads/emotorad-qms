import { prisma } from '@/lib/prisma';

/**
 * Returns the appropriate unit price for a component given a quantity and price book.
 * The highest tier whose `minQuantity` is less than or equal to the requested
 * quantity is selected.  If no tier exists, the function returns 0.  This helper
 * encapsulates the tiered pricing logic and can be reused when creating or
 * updating quotations.
 *
 * @param componentId The component identifier
 * @param priceBookId The price book identifier
 * @param quantity    The requested quantity
 */
export async function getUnitPrice(
  componentId: number,
  priceBookId: number,
  quantity: number,
): Promise<number> {
  const tiers = await prisma.tierPrice.findMany({
    where: {
      componentId,
      priceBookId,
      minQuantity: { lte: quantity },
    },
    orderBy: { minQuantity: 'desc' },
    take: 1,
  });
  if (tiers.length > 0) {
    return tiers[0].unitPrice;
  }
  return 0;
}