import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { StickyBookButton } from "./StickyBookButton";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { BookingDisabledBanner } from "@/components/BookingDisabledBanner";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-foreground focus:outline focus:outline-2 focus:outline-primary"
      >
        Skip to main content
      </a>
      <BookingDisabledBanner />
      <PaymentTestModeBanner />
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <Footer />
      <StickyBookButton />
    </div>
  );
}
