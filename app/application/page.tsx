import type { Metadata } from 'next';
import { ApplicationPage } from '@/application/ApplicationPage';

export const metadata: Metadata = {
  title: 'Commercial Truck Insurance Options | Vantins',
  description: 'Request personalized commercial truck insurance options for your operation. Compare coverage with support in English and Spanish.',
  alternates: { canonical: '/application' },
};

export default function Page() {
  return <ApplicationPage />;
}
