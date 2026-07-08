import { NextRequest, NextResponse } from 'next/server';
import { insforge } from '@/lib/insforge';
import { disperseFunds } from '@/lib/baas';

/**
 * POST /api/baas/transfer
 * Handles fund dispersion via GoldPayments
 */
export async function POST(req: NextRequest) {
  try {
    const { amount, clabe, beneficiaryName, description, accountId, userId } = await req.json();

    if (!amount || !clabe || !beneficiaryName || !accountId || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Check current balance
    const { data: account, error: accountError } = await insforge.database
      .from('bank_accounts')
      .select('balance')
      .eq('id', accountId)
      .eq('user_id', userId)
      .single();

    if (accountError || !account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    const transferAmount = Number(amount);
    if (Number(account.balance) < transferAmount) {
      return NextResponse.json({ error: 'Insufficient funds' }, { status: 400 });
    }

    // 2. Call GoldPayments Dispersion
    try {
      await disperseFunds({
        amount: transferAmount,
        clabe,
        beneficiaryName,
        description: description || 'Nexusbank Transfer'
      });
    } catch (dispersionError: any) {
      return NextResponse.json({ 
        error: dispersionError.message || 'The dispersion service is currently unavailable.' 
      }, { status: 502 });
    }

    // 3. Update Database
    
    // Deduct balance
    const { error: balanceError } = await insforge.database
      .from('bank_accounts')
      .update({ balance: Number(account.balance) - transferAmount })
      .eq('id', accountId);

    if (balanceError) throw balanceError;

    // Record transaction
    const { error: txError } = await insforge.database
      .from('transactions')
      .insert([{
        user_id: userId,
        from_account_id: accountId,
        amount: Math.round(transferAmount * 100),
        transaction_type: 'debit',
        description: description || `Transfer to ${beneficiaryName}`,
        status: 'completed',
        currency: 'MXN'
      }]);

    if (txError) throw txError;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Transfer API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal transfer error' }, { status: 500 });
  }
}
