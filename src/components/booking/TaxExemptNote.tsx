/**
 * Small muted note for tax-exempt organizations.
 *
 * Text-only: no pricing, no tax math, no analytics/tracking calls.
 * "call" is a tel: link, "text" is an sms: link, and the phone number itself
 * is a tel: link so it stays tappable on phones.
 */
export function TaxExemptNote() {
  return (
    <p className="text-xs text-muted-foreground leading-snug rounded-md border border-border px-2.5 py-1.5">
      Booking for a tax-exempt organization? Please{" "}
      <a
        href="tel:+14074971840"
        className="underline font-medium whitespace-nowrap"
      >
        call
      </a>{" "}
      or{" "}
      <a
        href="sms:+14074971840"
        className="underline font-medium whitespace-nowrap"
      >
        text
      </a>{" "}
      <a
        href="tel:+14074971840"
        className="underline font-medium whitespace-nowrap"
      >
        (407) 497-1840
      </a>{" "}
      to book. We can't refund sales tax once a booking is made.
    </p>
  );
}
