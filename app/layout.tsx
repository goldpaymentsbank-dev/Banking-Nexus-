import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import Assistant from '@/components/Assistant';

export const metadata: Metadata = {
  title: 'Nexusbank | Modern Digital Banking',
  description: 'Experience the future of finance with Nexusbank. Secure, intuitive, and lightning-fast banking.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="bg-slate-50 text-slate-900 antialiased">
        <AuthProvider>
          {children}
          <Assistant />
        </AuthProvider>
      </body>
    </html>
  );
}
