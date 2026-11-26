import type { Metadata } from 'next';
import { CampaignPage } from '@/campaign/CampaignPage';

const siteUrl = 'https://vantins-website.diego681936.chatgpt.site';

export const metadata: Metadata = {
  title: 'Compare Truck Insurance Before Renewal | Vantins',
  description:
    'Renewing commercial truck insurance in the next 60 days? Send your USDOT and compare coverage options with Vantins in Florida and Texas.',
  alternates: { canonical: `${siteUrl}/campaign` },
  keywords: [
    'truck insurance renewal',
    'commercial truck insurance comparison',
    'USDOT insurance quote',
    'Florida trucking insurance',
    'Texas trucking insurance',
    'Vantins insurance',
  ],
  openGraph: {
    title: 'Compare Truck Insurance Before Renewal | Vantins',
    description:
      'Compare commercial trucking coverage from multiple insurers before your renewal. Support in English and Spanish.',
    url: `${siteUrl}/campaign`,
    siteName: 'Vantins',
    images: [{ url: '/trucker.jpg', width: 2000, height: 1331, alt: 'Commercial truck driver beside a semi truck' }],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Compare Truck Insurance Before Renewal | Vantins',
    description: 'Compare commercial truck insurance options before renewal with Vantins.',
    images: ['/trucker.jpg'],
  },
};

export default function Campaign() {
  return <CampaignPage />;
}
