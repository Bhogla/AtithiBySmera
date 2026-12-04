import type { Metadata } from 'next';
import { RoomJourneyHero } from '@/components/hero/RoomJourneyHero';
import { TrustStrip } from '@/components/sections/TrustStrip';
import { NineCategoriesCutaway } from '@/components/sections/NineCategoriesCutaway';
import { CategoryGridSection } from '@/components/sections/CategoryGrid';
import { ProcessTimeline } from '@/components/sections/ProcessTimeline';
import { SegmentsSection } from '@/components/sections/SegmentsSection';
import { WhyAtithi } from '@/components/sections/WhyAtithi';
import { ConceptsGallery } from '@/components/sections/ConceptsGallery';
import { MaterialsStrip } from '@/components/sections/MaterialsStrip';
import { DevoBhavaBand } from '@/components/sections/DevoBhavaBand';
import { PartnerCta } from '@/components/sections/PartnerCta';
import { HomeFaqs } from '@/components/sections/HomeFaqs';
import { ContactBand } from '@/components/sections/ContactBand';
import { localBusinessLd } from '@/lib/schema';

export const metadata: Metadata = {
  title: { absolute: 'Atithi by SMERA · Hotel room interiors, floor to ceiling' },
  description:
    'Atithi by SMERA supplies and installs everything a hotel room needs after construction. Dehradun. Nine categories, one team, one schedule.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Atithi by SMERA · Hotel room interiors',
    description: 'From bare walls to the first guest. One partner, nine categories, supplied and installed.',
    images: ['/images/concepts/mountain-resort-suite.webp'],
    type: 'website',
  },
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessLd()) }} />
      <RoomJourneyHero />
      <TrustStrip />
      <NineCategoriesCutaway />
      <CategoryGridSection />
      <ProcessTimeline />
      <SegmentsSection />
      <WhyAtithi />
      <ConceptsGallery />
      <MaterialsStrip />
      <DevoBhavaBand />
      <PartnerCta />
      <HomeFaqs />
      <ContactBand />
    </>
  );
}
