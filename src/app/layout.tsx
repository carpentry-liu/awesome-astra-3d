import type { Metadata } from 'next';
import './globals.css';
import './catalog.css';
import './video.css';
import './welcome.css';
import './gallery.css';
import cases from '../../data/catalog-index.json';
import { ENGLISH_HOME, SITE_URL } from '@/lib/site.mjs';
const shareImage = new URL('share.jpg', SITE_URL).href;
const title = 'GPT-Ada, Claude 5.6 & GPT-6.3 Astra 3D Examples | Astra 3D Atlas';
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description: `浏览 ${cases.length} 条记录，涵盖 GPT-Ada、Claude Opus 5.6、Sonnet 5.6、GPT-6.3 Astra 与 Claude Fable 5.2。对照试玩同题作品，查看原始提示词、Blender 工程、Three.js 源码、游戏实录与 GIF 动图。`,
  alternates: {
    canonical: SITE_URL,
    languages: {
      'zh-CN': SITE_URL,
      en: new URL(ENGLISH_HOME, SITE_URL).href,
      'x-default': SITE_URL,
    },
  },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: 'Astra 3D Atlas',
    title,
    description: 'Compare playable 3D demos, read original prompts and explore Blender projects, Three.js code, full recordings and GIFs.',
    url: SITE_URL,
    images: [{url:shareImage,alt:'Astra 3D Atlas — actual gallery preview'}],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: 'Public project links, playable demos, complete clips and original creator records.',
    images: [shareImage],
  },
  icons: { icon: './favicon.svg' },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" className="dark">
      <body>
        {children}
        <script defer src="./atlas-metrics.js" />
      </body>
    </html>
  );
}
