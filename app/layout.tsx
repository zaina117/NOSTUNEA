import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'NOSTUNEA — Music becomes memory', description: 'A place where music becomes memory.' };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
