import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Industries } from "@/components/Industries";
import { JsonLd } from "@/components/JsonLd";
import { OnSite } from "@/components/OnSite";
import { Partners } from "@/components/Partners";
import { PreviewBanner } from "@/components/PreviewBanner";
import { Process } from "@/components/Process";
import { QuoteDialog } from "@/components/QuoteDialog";
import { Services } from "@/components/Services";
import { Testimonials } from "@/components/Testimonials";
import { WhyUs } from "@/components/WhyUs";
import { Work } from "@/components/Work";
import { privacyPageVisible } from "@/lib/flags";
import { navItems } from "@/lib/nav";

/*
 * The whole page is rendered to HTML at build time and served from the CDN.
 * Only a few small pieces ship JavaScript: the mobile menu, the photo viewer,
 * the quote pop-up and the enquiry form. Everything else is HTML and CSS.
 */
export default function HomePage() {
  return (
    <>
      <JsonLd />
      <Header items={navItems} />
      <main id="main" tabIndex={-1}>
        <div id="top" />
        <Hero />
        <Partners />
        <Work />
        <Testimonials />
        <Services />
        <OnSite />
        <Industries />
        <WhyUs />
        <Process />
        <Contact />
        <Faq />
      </main>
      <Footer items={navItems} />
      <QuoteDialog showPrivacyLink={privacyPageVisible} />
      <PreviewBanner />
      <div className="scroll-progress" aria-hidden="true" />
    </>
  );
}
