import { NextRequest, NextResponse } from 'next/server';
import { listLendingProducts, createLendingProduct } from '@/lib/baas';

/**
 * GET /api/baas/lending/products
 * Lists all lending products
 */
export async function GET() {
  try {
    const result = await listLendingProducts();
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('List Lending Products API Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to list lending products' 
    }, { status: 500 });
  }
}

/**
 * POST /api/baas/lending/products
 * Creates a new lending product
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await createLendingProduct(body);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Create Lending Product API Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to create lending product' 
    }, { status: 500 });
  }
}
