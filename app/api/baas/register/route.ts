import { NextRequest, NextResponse } from 'next/server';
import { createFinancialAccount } from '@/lib/baas';

/**
 * POST /api/baas/register
 * Orchestrates STP CLABE generation and Pomelo Virtual Card issuance
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fullName, email, curp, phone, userId } = body;

    if (!fullName || !email || !curp || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await createFinancialAccount({
      fullName,
      email,
      curp,
      phone,
      userId
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Registration API Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to create financial account' 
    }, { status: 500 });
  }
}
