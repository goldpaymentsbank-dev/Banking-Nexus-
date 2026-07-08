import axios from 'axios';
import { insforge } from './insforge';

// Configuration from environment variables
const STP_API_URL = process.env.STP_API_URL;
const POMELO_API_URL = process.env.POMELO_API_URL || 'https://api.pomelo.la';
const POMELO_AUTH_URL = process.env.POMELO_AUTH_URL || 'https://auth.pomelo.la';
const GOLDPAYMENTS_API_URL = process.env.GOLDPAYMENTS_API_URL || 'https://api.goldpayments.com.v1';
const GOLDPAYMENTS_SECRET_KEY = process.env.GOLDPAYMENTS_SECRET_KEY;

export interface UserRegistration {
  fullName: string;
  email: string;
  curp: string;
  phone: string;
  userId: string;
}

let cachedToken: string | null = null;
let tokenExpiry: number = 0;

async function getPomeloToken() {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  try {
    const response = await axios.post(`${POMELO_AUTH_URL}/oauth/token`, {
      client_id: process.env.POMELO_CLIENT_ID,
      client_secret: process.env.POMELO_CLIENT_SECRET,
      audience: process.env.POMELO_AUDIENCE || 'https://api.pomelo.la',
      grant_type: 'client_credentials'
    });

    cachedToken = response.data.access_token;
    tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000; // Buffer 1 min
    return cachedToken;
  } catch (error: any) {
    console.error('❌ Pomelo Auth Error:', error.response?.data || error.message);
    throw new Error('Pomelo authentication failed.');
  }
}

export async function createFinancialAccount(user: UserRegistration) {
  try {
    const token = await getPomeloToken();
    console.log(`[1/3] Iniciando proceso para: ${user.fullName}`);

    // Paso A: Generar CLABE en STP/Cuenca para recibir SPEI
    const stpResponse = await axios.post(`${STP_API_URL}/cuentas`, {
      nombre: user.fullName,
      curp: user.curp,
      cuentaSiguiente: true,
      empresa: process.env.STP_EMPRESA_NAME
    }, {
      headers: { 'Authorization': `Bearer ${process.env.STP_API_KEY}` }
    });

    const clabeAsignada = stpResponse.data.clabe;
    console.log(`[2/3] Cuenta CLABE interbancaria creada: ${clabeAsignada}`);

    // Paso B: Registrar el usuario en Pomelo v1
    const customerResponse = await axios.post(`${POMELO_API_URL}/users/v1`, {
      name: user.fullName.split(' ')[0],
      surname: user.fullName.split(' ').slice(1).join(' '),
      email: user.email,
      operation_country: 'MEX',
      identification_type: 'CURP',
      identification_value: user.curp
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    // Paso C: Emitir la tarjeta virtual en Pomelo v1
    const cardResponse = await axios.post(`${POMELO_API_URL}/cards/v1`, {
      user_id: customerResponse.data.data.id,
      card_type: 'VIRTUAL'
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    console.log(`[3/3] Tarjeta virtual emitida exitosamente.`);

    const accountData = {
      user_id: user.userId,
      account_number: clabeAsignada,
      account_type: 'checking',
      currency: 'MXN',
      balance: 0,
      available_balance: 0,
      status: 'active'
    };

    // Save to InsForge Database
    const { data: savedAccount, error: dbError } = await insforge.database
      .from('bank_accounts')
      .insert([accountData])
      .select()
      .single();

    if (dbError) {
      console.error('Error saving account to DB:', dbError);
      throw dbError;
    }

    // Save Card to InsForge Database
    const { error: cardDbError } = await insforge.database
      .from('cards')
      .insert([{
        user_id: user.userId,
        bank_account_id: savedAccount.id,
        external_card_id: cardResponse.data.data.id,
        brand: cardResponse.data.data.brand,
        masked_number: cardResponse.data.data.masked_number,
        expiration_date: cardResponse.data.data.expiration_date,
        status: 'active'
      }]);

    if (cardDbError) {
      console.error('Error saving card to DB:', cardDbError);
      // We don't throw here to avoid failing the whole process if card save fails but account is ok
    }

    return {
      status: 'success',
      account: savedAccount,
      clabe: clabeAsignada,
      banco: 'STP (SPEI)',
      tarjetaVirtual: {
        id: cardResponse.data.data.id,
        brand: cardResponse.data.data.brand,
        masked_number: cardResponse.data.data.masked_number,
        expiration: cardResponse.data.data.expiration_date
      }
    };

  } catch (error: any) {
    console.error('❌ Error en el flujo BaaS:', error.response?.data || error.message);
    throw new Error('El alta financiera falló.');
  }
}

export async function getLendingProduct(productId: string) {
  try {
    const token = await getPomeloToken();
    const response = await axios.get(`${POMELO_API_URL}/lending/v1/products/${productId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data;
  } catch (error: any) {
    console.error('❌ Error fetching lending product:', error.response?.data || error.message);
    throw new Error('Failed to fetch lending product.');
  }
}

export async function listLendingProducts() {
  try {
    const token = await getPomeloToken();
    const response = await axios.get(`${POMELO_API_URL}/lending/v1/products`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data;
  } catch (error: any) {
    console.error('❌ Error listing lending products:', error.response?.data || error.message);
    throw new Error('Failed to list lending products.');
  }
}

export async function createLendingProduct(productData: any) {
  try {
    const token = await getPomeloToken();
    const response = await axios.post(`${POMELO_API_URL}/lending/v1/products`, productData, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data;
  } catch (error: any) {
    console.error('❌ Error creating lending product:', error.response?.data || error.message);
    throw new Error('Failed to create lending product.');
  }
}

export async function disperseFunds(params: {
  amount: number;
  clabe: string;
  beneficiaryName: string;
  description: string;
}) {
  try {
    const response = await axios.post(`${GOLDPAYMENTS_API_URL}/dispersions`, {
      amount: params.amount,
      clabe_destinatario: params.clabe,
      nombre_beneficiario: params.beneficiaryName,
      concepto: params.description
    }, {
      headers: { 
        'Authorization': `Bearer ${GOLDPAYMENTS_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error: any) {
    console.error('❌ GoldPayments Dispersion Error:', error.response?.data || error.message);
    throw new Error('Transfer dispersion failed.');
  }
}
