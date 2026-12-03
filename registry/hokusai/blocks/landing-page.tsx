import { CtaBand } from "@/components/blocks/cta-band"
import { FaqSection } from "@/components/blocks/faq"
import { FeatureGrid } from "@/components/blocks/feature-grid"
import { Hero } from "@/components/blocks/hero"
import { PricingSection } from "@/components/blocks/pricing"
import { SiteFooter } from "@/components/blocks/site-footer"
import { SiteHeader } from "@/components/blocks/site-header"
import { Testimonials } from "@/components/blocks/testimonials"

/** The sections above, composed into one product landing page. */
export function LandingPage() {
  return (
    <div className="bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <FeatureGrid />
        <Testimonials />
        <PricingSection />
        <FaqSection />
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  )
}
