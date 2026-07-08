'use server';

import { createFinancialAccount, UserRegistration } from '@/lib/baas';

export async function registerFinancialAccountAction(formData: UserRegistration) {
  try {
    const result = await createFinancialAccount(formData);
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
