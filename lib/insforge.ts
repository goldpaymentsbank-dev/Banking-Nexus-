import { createClient } from '@insforge/sdk';

// Initialize the InsForge client
// These variables should be defined in your environment
export const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});
