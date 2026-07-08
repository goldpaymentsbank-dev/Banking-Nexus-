import { NextRequest, NextResponse } from 'next/server';
import { insforge } from '@/lib/insforge';
import crypto from 'crypto';

/**
 * POST /api/baas/webhook
 * Receives real-time SPEI notifications from STP via GoldPayments
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const payload = JSON.parse(rawBody);
    
    // 0. Validate Signature (Security)
    const signature = req.headers.get('X-GoldPayments-Signature');
    const webhookSecret = process.env.GOLDPAYMENTS_WEBHOOK_SECRET;

    if (webhookSecret && signature) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex');

      if (signature !== expectedSignature) {
        console.warn('❌ Invalid Webhook Signature');
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      }
    }

    console.log('STP Webhook Received:', payload);

    // Standard STP payload fields (mock/standard format)
    const { 
      clabe,          // The CLABE that received the money
      monto,          // Amount in MXN
      concepto,       // Transfer description
      referencia,     // Numerical reference
      idStp           // STP unique ID for the transaction
    } = payload;

    if (!clabe || !monto) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    // 1. Find the bank account associated with this CLABE (stored in account_number)
    const { data: account, error: accountError } = await insforge.database
      .from('bank_accounts')
      .select('user_id, id, balance, available_balance')
      .eq('account_number', clabe)
      .maybeSingle();

    if (accountError || !account) {
      console.error('Account not found for CLABE:', clabe);
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    const depositAmount = parseFloat(monto);

    // 2. Insert the transaction record
    const { error: txError } = await insforge.database
      .from('transactions')
      .insert([{
        user_id: account.user_id,
        amount: Math.round(depositAmount * 100), // Store in cents if your DB expects bigint, or just depositAmount
        currency: 'MXN',
        transaction_type: 'deposit',
        description: concepto || 'Incoming SPEI',
        reference_number: referencia || idStp?.toString(),
        status: 'completed',
        raw: payload
      }]);

    if (txError) {
      console.error('Failed to record transaction:', txError);
      return NextResponse.json({ error: 'Database update failed' }, { status: 500 });
    }

    // 3. Update the account balance
    const { error: balanceError } = await insforge.database
      .from('bank_accounts')
      .update({
        balance: Number(account.balance) + depositAmount,
        available_balance: Number(account.available_balance) + depositAmount,
        updated_at: new Date().toISOString()
      })
      .eq('id', account.id);

    if (balanceError) {
      console.error('Failed to update balance:', balanceError);
      // We don't return error here because the transaction was already recorded
    }

    return NextResponse.json({ success: true, message: 'Transaction recorded' });
  } catch (error: any) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
