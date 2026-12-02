import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { ArchImage } from '@/components/ui/ArchImage';
import { Kicker } from '@/components/ui/Kicker';
import { BRAND } from '@/data/site';

export default function HomePage() {
  return (
    <>
      {/* Static arch hero (Phase 3 brings the full room-build scroll hero). */}
      <section className="band-ivory">
        <Container className="py-16 md:py-24 grid gap-10 md:grid-cols-[1.1fr_1fr] items-center">
          <div>
            <div className="flex items-center gap-3 mb-5"><span className="rule-gold" /><Kicker>Atithi by SMERA · Hotel room interiors</Kicker></div>
            <h1 className="max-w-[16ch]">From bare walls to the first guest.</h1>
            <p className="mt-5 text-[17px] text-[var(--color-ink-muted)] max-w-[52ch]">
              {BRAND.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/quote" size="lg">Get a quotation</Button>
              <Button href="/catalogue/atithi-catalogue.pdf" variant="secondary" size="lg">Download catalogue</Button>
            </div>
          </div>
          <div className="relative">
            <ArchImage
              src="/images/concepts/mountain-resort-suite.webp"
              alt="Concept of a mountain resort suite with a view onto the valley."
              concept
              aspect={4/5}
              priority
            />
          </div>
        </Container>
      </section>

      <section className="band-sand">
        <Container className="py-16 md:py-20">
          <SectionHeader
            kicker="This is the foundation"
            title="The rest of the home page lands in Phase 3."
            lead="Header, mega menu, mobile menu, footer, floating Call and WhatsApp, enquiry modal, placeholder routes and the styleguide are all live. Visit /styleguide to review the tokens and every primitive."
          />
          <div className="mt-8">
            <Button href="/styleguide" variant="secondary">Open the styleguide</Button>
          </div>
        </Container>
      </section>
    </>
  );
}
