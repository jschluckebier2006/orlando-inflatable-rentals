import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/seo/SEOHead";

export default function AccessibilityStatement() {
  return (
    <Layout>
      <SEOHead
        title="Accessibility Statement"
        description="Orlando Inflatables aims to meet WCAG 2.1 AA. If you have trouble using our site, call or text (407) 497-1840 and we'll help."
        canonical="/accessibility"
      />

      <section className="section-padding">
        <div className="container-page">
          <div className="max-w-4xl mx-auto">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-8">
              Accessibility Statement
            </h1>

            <p className="text-muted-foreground leading-relaxed mb-6">
              Orlando Inflatables aims to meet WCAG 2.1 AA on this website. We want everyone
              who visits to be able to browse our rentals, check availability, and get in touch
              with us without barriers.
            </p>

            <h2 className="font-display text-xl font-semibold text-foreground mt-8 mb-4">
              Ongoing efforts
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground leading-relaxed mb-6">
              <li>Alt text on images</li>
              <li>Keyboard navigation</li>
              <li>Color contrast</li>
              <li>A skip link to the main content on every page</li>
            </ul>

            <h2 className="font-display text-xl font-semibold text-foreground mt-8 mb-4">
              Need help?
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              If you have trouble using any part of this site, call or text us at{" "}
              <a href="tel:4074971840" className="text-primary font-semibold hover:underline">
                (407) 497-1840
              </a>{" "}
              or email{" "}
              <a
                href="mailto:orlandoinflatablesllc@gmail.com"
                className="text-primary font-semibold hover:underline"
              >
                orlandoinflatablesllc@gmail.com
              </a>
              . We'll help you get what you need and fix the problem on our side.
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
