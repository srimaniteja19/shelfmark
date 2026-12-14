import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';
import '@/styles/site.css';
import '@/styles/library.css';
import '@/styles/book.css';
import '@/styles/app.css';
import Sprite from '@/components/Sprite';

export const metadata = {
  title: { default: 'Shelfmark', template: '%s · Shelfmark' },
  description: 'A private study library: long-form, interactive courses on system design, AI engineering, AI fundamentals and communication.',
  openGraph: { title: 'Shelfmark', description: 'Interactive courses on system design, AI engineering, AI fundamentals and communication.', type: 'website' },
  icons: { icon: '/favicon.svg' },
  robots: { index: false, follow: false }
};
export const viewport = { themeColor: '#F2EFE6', width: 'device-width', initialScale: 1 };

// sets the colour theme before first paint, so there is no flash
const SKIN = `{let k;try{k=localStorage.getItem('shelfmark-skin')}catch(e){}const r=document.documentElement;r.dataset.skin=k||(matchMedia('(prefers-color-scheme: dark)').matches?'night':'paper')}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: SKIN }} /></head>
      <body>
        <Sprite />
        {children}
      </body>
    </html>
  );
}
