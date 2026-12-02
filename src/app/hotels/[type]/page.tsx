import { notFound } from 'next/navigation';
import { SEGMENTS } from '@/data/segments';
import { PlaceholderPage } from '@/components/layout/PlaceholderPage';

export function generateStaticParams() {
  return SEGMENTS.map(s => ({ type: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const s = SEGMENTS.find(x => x.slug === type);
  return s ? { title: s.title, description: s.line } : {};
}

export default async function HotelSegmentPlaceholder({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const s = SEGMENTS.find(x => x.slug === type);
  if (!s) notFound();
  return <PlaceholderPage kicker="Who we serve" title={s.title} lead={s.line} cta={{ href: '/products', label: 'Browse the catalogue' }} />;
}
