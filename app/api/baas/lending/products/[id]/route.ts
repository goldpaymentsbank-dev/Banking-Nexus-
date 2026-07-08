import { NextRequest, NextResponse } from 'next/server';
import { getLendingProduct } from '@/lib/baas';

/**
 * GET /api/baas/lending/products/[id]
 * Fetches lending product details from Pomelo
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await params;

    if (!productId) {
      return NextResponse.json({ error: 'Missing product ID' }, { status: 400 });
    }

    const result = await getLendingProduct(productId);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Lending Product API Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to fetch lending product' 
    }, { status: 500 });
  }
}
