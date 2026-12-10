import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, Phone, ShoppingCart, Shield, Sparkles, Clock, ArrowRight } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/seo/SEOHead";
import { BreadcrumbSchema } from "@/components/seo/BreadcrumbSchema";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { ProductCard } from "@/components/inventory/ProductCard";
import { ProductSpecs, specsIncludePrice } from "@/components/inventory/ProductSpecs";
import { useInventory, CATEGORY_LABELS, CATEGORY_LINKS } from "@/lib/inventory";
import { useCart } from "@/contexts/CartContext";
import { toast } from "@/hooks/use-toast";
import { RESERVE_PHONE_HREF, trackCallToReserve } from "@/lib/analytics";
import { productTitle, productDescription } from "@/lib/productSeo";

// Same copy as the category pages' trust badges
const trustBadges = [
  { icon: Shield, title: "Licensed & Insured", description: "Full liability coverage for your peace of mind" },
  { icon: Sparkles, title: "Clean & Sanitized", description: "Thoroughly cleaned after every rental" },
  { icon: Clock, title: "On-Time Delivery", description: "Professional setup and pickup included" },
];

const BASE = "https://orlandoinflatables.com";
const abs = (u: string) => (/^https?:\/\//.test(u) ? u : `${BASE}${u}`);

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, loading } = useInventory();
  const { addItem, has, openCart } = useCart();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  const product = products.find((p) => p.slug === slug);

  useEffect(() => {
    if (!api) return;
    const on = () => setCurrent(api.selectedScrollSnap());
    on();
    api.on("select", on);
    return () => { api.off("select", on); };
  }, [api]);
  useEffect(() => { setCurrent(0); api?.scrollTo(0, true); }, [slug, api]);

  if (loading) {
    return (
      <Layout>
        <div className="container-page section-padding grid gap-8 md:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <SEOHead title="Unit not found" description="This rental unit could not be found." canonical={`/rentals/${slug ?? ""}`} noindex />
        <div className="container-page section-padding text-center max-w-xl mx-auto">
          <h1 className="font-display text-3xl font-bold text-foreground">Unit not found</h1>
          <p className="mt-3 text-muted-foreground">We couldn't find that rental. It may have been renamed or retired.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild><Link to="/rentals">Browse all rentals</Link></Button>
            <Button asChild variant="outline"><Link to="/">Go to homepage</Link></Button>
          </div>
        </div>
      </Layout>
    );
  }

  const inCart = has(product.id);
  const phoneOnly = product.bookableOnline === false;
  const hidePrice = specsIncludePrice(product.specs);
  const images = product.images.length ? product.images : [product.image];
  const catLabel = CATEGORY_LABELS[product.category];
  const catLink = CATEGORY_LINKS[product.category];
  const catName = product.category === "tables-chairs" ? catLabel : `${catLabel} Rentals`;
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const features = (product.features ?? []).filter((f) => f && f.trim());
  const url = `/rentals/${product.slug}`;

  const handleAdd = () => {
    if (inCart) { openCart(); return; }
    addItem(product);
    toast({ title: "Added to cart", description: `${product.name} was added to your cart.` });
    openCart();
  };

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: images.map(abs),
    ...(product.description ? { description: product.description } : {}),
    brand: { "@type": "Brand", name: "Orlando Inflatables" },
    offers: {
      "@type": "Offer",
      price: product.price.toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${BASE}${url}`,
    },
  };

  return (
    <Layout>
      <SEOHead
        title={productTitle(product.name)}
        exactTitle
        description={productDescription(product)}
        canonical={url}
        ogImage={abs(product.image)}
        ogType="product"
        schemaJson={schema}
      />
      <BreadcrumbSchema items={[{ name: catName, href: catLink }, { name: product.name, href: url }]} />

      <section className="container-page pb-10">
        <div className="grid gap-6 md:grid-cols-2 md:gap-10">
          {/* Gallery */}
          <div>
            <Carousel setApi={setApi} opts={{ loop: images.length > 1 }} className="relative">
              <CarouselContent>
                {images.map((src, i) => (
                  <CarouselItem key={src}>
                    <div className="aspect-[4/3] max-h-[60vh] md:max-h-none w-full rounded-lg bg-muted/30 flex items-center justify-center overflow-hidden">
                      <img width={800} height={600}
                        src={src}
                        alt={`${product.name} – photo ${i + 1}`}
                        loading={i === 0 ? "eager" : "lazy"}
                        decoding="async"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              {images.length > 1 && (
                <>
                  <CarouselPrevious className="hidden md:inline-flex left-2" />
                  <CarouselNext className="hidden md:inline-flex right-2" />
                  <span className="absolute bottom-2 right-2 rounded-full bg-background/90 px-2.5 py-0.5 text-xs font-semibold text-foreground shadow-sm">
                    {current + 1} / {images.length}
                  </span>
                </>
              )}
            </Carousel>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => api?.scrollTo(i)}
                    aria-label={`Show photo ${i + 1}`}
                    aria-current={i === current}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 bg-muted/30 ${i === current ? "border-primary" : "border-transparent"}`}
                  >
                    <img width={160} height={160} src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground leading-tight">{product.name}</h1>
            {product.size && <p className="mt-2 text-muted-foreground">{product.size}</p>}
            {product.ageRange && <p className="text-muted-foreground">Ages: {product.ageRange}</p>}
            {!hidePrice && <p className="mt-3 text-3xl font-bold text-foreground">${product.price} / day</p>}
            <ProductSpecs specs={product.specs} />
            <div className="mt-5 max-w-sm">
              {phoneOnly ? (
                <Button asChild className="w-full min-h-[48px] bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold">
                  <a href={RESERVE_PHONE_HREF} onClick={() => trackCallToReserve(product)}>
                    <Phone className="h-4 w-4 mr-1.5" />
                    Call to Reserve
                  </a>
                </Button>
              ) : (
                <Button type="button" onClick={handleAdd} className="w-full min-h-[48px] bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold">
                  {inCart ? (<><Check className="h-4 w-4 mr-1.5" />In Cart — View</>) : (<><ShoppingCart className="h-4 w-4 mr-1.5" />Book Now</>)}
                </Button>
              )}
              <p className="mt-2 text-sm text-muted-foreground text-center">
                Questions? Call <a href="tel:4074971840" className="font-semibold text-primary hover:underline">(407) 497-1840</a>
              </p>
            </div>

            {features.length > 0 && (
              <div className="mt-8">
                <h2 className="font-display text-xl font-bold text-foreground">Highlights</h2>
                <ul className="mt-3 space-y-2">
                  {features.map((f) => (
                    <li key={f} className="flex gap-2 text-foreground">
                      <Check className="h-5 w-5 shrink-0 text-primary mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {product.description && product.description.trim() && (
          <div className="mt-10 max-w-3xl">
            <h2 className="font-display text-2xl font-bold text-foreground">About this unit</h2>
            <p className="mt-3 whitespace-pre-line text-muted-foreground leading-relaxed">{product.description}</p>
          </div>
        )}

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {trustBadges.map((b) => (
            <div key={b.title} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
              <b.icon className="h-6 w-6 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-foreground">{b.title}</p>
                <p className="text-sm text-muted-foreground">{b.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-page pb-14">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-2xl font-bold text-foreground">More {catName}</h2>
            <Link to={catLink} className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </Layout>
  );
}
