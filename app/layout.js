import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';
import '@/styles/site.css';
import '@/styles/library.css';
import '@/styles/book.css';
import '@/styles/app.css';
import Sprite from '@/components/Sprite';
import { RegisterSW } from '@/components/InstallApp';

export const metadata = {
  title: { default: 'Shelfmark', template: '%s · Shelfmark' },
  description: 'A private study library: long-form, interactive courses on system design, AI engineering, AI fundamentals and communication.',
  openGraph: { title: 'Shelfmark', description: 'Interactive courses on system design, AI engineering, AI fundamentals and communication.', type: 'website' },
  icons: { icon: '/favicon.svg', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Shelfmark', statusBarStyle: 'default' },
  applicationName: 'Shelfmark',
  robots: { index: false, follow: false }
};
export const viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#F2EFE6' }, { media: '(prefers-color-scheme: dark)', color: '#16151A' }], width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// sets the colour theme before first paint, so there is no flash
const SKIN = `{let k;try{k=localStorage.getItem('shelfmark-skin')}catch(e){}const r=document.documentElement;r.dataset.skin=k||(matchMedia('(prefers-color-scheme: dark)').matches?'night':'paper')}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: SKIN }} /></head>
      <body>
        <Sprite />
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
