// Makes Shelfmark installable as an app (desktop and phone).
export default function manifest() {
  return {
    id: '/library',
    name: 'Shelfmark',
    short_name: 'Shelfmark',
    description: 'Your private study library: interactive courses on systems, AI and craft.',
    start_url: '/library',
    scope: '/',
    display: 'standalone',
    display_override: ['window-controls-overlay', 'standalone'],
    orientation: 'any',
    background_color: '#F2EFE6',
    theme_color: '#F2EFE6',
    categories: ['education', 'books', 'productivity'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ],
    shortcuts: [
      { name: 'Your library', url: '/library', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Your progress', url: '/library/progress', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'My notes', url: '/notes', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] }
    ]
  };
}
