import { useEffect, useMemo, useState } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getStripe, resolveStripeEnvironment } from "@/lib/stripe";
import { cn } from "@/lib/utils";
import { cardAndCashTotals, computeBreakdown, DEPOSIT_CHARGE, salesTaxLabel, type PaymentMethodChoice } from "@/lib/pricing";
import { TaxExemptNote } from "./TaxExemptNote";

const ORDER_MINIMUM = 100;

interface PaymentStepProps {
  /** Pre-tax, pre-waiver subtotal (items × duration multiplier). */
  subtotal: number;
  damageWaiver: boolean;
  /** Delivery fee from the ZIP's zone (display only — the server re-derives it). */
  deliveryFee?: number;
  /** Friendly zone label (e.g. "Avalon Park"). */
  zoneCity?: string | null;
  payload: any; // booking payload posted to create-booking-checkout
  onBack: () => void;
  /** Lifted state so the Step-3 review summary can mirror the choice. */
  paymentChoice?: PaymentMethodChoice;
  onPaymentChoiceChange?: (c: PaymentMethodChoice) => void;
}

export function PaymentStep({
  subtotal, damageWaiver, deliveryFee = 0, zoneCity = null, payload, onBack,
  paymentChoice, onPaymentChoiceChange,
}: PaymentStepProps) {
  const { toast } = useToast();
  const [internalChoice, setInternalChoice] = useState<PaymentMethodChoice>("card_on_file");
  const choice = paymentChoice ?? internalChoice;
  const setChoice = (c: PaymentMethodChoice) => {
    setInternalChoice(c);
    onPaymentChoiceChange?.(c);
  };
  const bd = useMemo(
    () => computeBreakdown(subtotal, damageWaiver, deliveryFee, choice),
    [subtotal, damageWaiver, deliveryFee, choice],
  );
  const total = bd.total;
  // Both prices, always shown: card price first, then the cash price and its saving.
  const both = useMemo(
    () => cardAndCashTotals(subtotal, damageWaiver, deliveryFee),
    [subtotal, damageWaiver, deliveryFee],
  );
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const belowMinimum = bd.subtotal < ORDER_MINIMUM;
  const minimumShortfall = Math.max(0, ORDER_MINIMUM - bd.subtotal);

  const balance = useMemo(
    () => Math.max(0, Math.round((total - DEPOSIT_CHARGE) * 100) / 100),
    [total],
  );

  async function startPayment() {
    setLoading(true);
    try {
      const environment = await resolveStripeEnvironment();
      const { data, error } = await supabase.functions.invoke("create-booking-checkout", {
        body: {
          ...payload,
          payment_choice: choice,
          delivery_fee: deliveryFee,
          delivery_zone_city: zoneCity,
          return_url: `${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
          environment,
        },
      });
      if (error || !data?.clientSecret) {
        const ctx: any = (error as any)?.context;
        let msg = "Could not start payment. Please try again.";
        if (ctx?.json?.error) msg = ctx.json.error;
        else if (typeof ctx?.body === "string") { try { msg = JSON.parse(ctx.body).error ?? msg; } catch {} }
        toast({ title: "Payment failed", description: msg, variant: "destructive" });
        return;
      }
      setClientSecret(data.clientSecret);
    } finally {
      setLoading(false);
    }
  }

  if (clientSecret) {
    return (
      <div className="space-y-3">
        <div className="border border-border rounded-md overflow-hidden">
          <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret: async () => clientSecret }}>
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </div>
      </div>
    );
  }

  const Option = ({ value, label, amount, badge, sub, popular }: { value: PaymentMethodChoice; label: string; amount: string; badge: string; sub: string; popular?: boolean }) => {
    const selected = choice === value;
    return (
      <button
        type="button"
        onClick={() => setChoice(value)}
        role="radio"
        aria-checked={selected}
        className={cn(
          "relative w-full text-left rounded-lg border p-4 sm:p-5 transition-colors",
          selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:border-primary/40"
        )}
      >
        {popular && (
          <span className="absolute -top-2 right-3 rounded-full bg-secondary text-secondary-foreground text-[10px] font-semibold px-2 py-0.5 shadow-sm">
            Most Popular
          </span>
        )}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span
              className={cn(
                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                selected ? "border-primary" : "border-muted-foreground/40"
              )}
            >
              {selected && <span className="h-2 w-2 rounded-full bg-primary" />}
            </span>
            <div className="min-w-0 space-y-1.5">
              <p className="text-sm font-semibold">{label}</p>
              <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs font-semibold">
                {badge}
              </span>
              <p className="text-xs text-muted-foreground">{sub}</p>
            </div>
          </div>
          <span className="text-sm font-semibold shrink-0">{amount}</span>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-md bg-muted/40 p-3 text-sm">
        <div className="space-y-0.5">
          <div className="flex justify-between"><span>Subtotal</span><span>${bd.subtotal.toFixed(2)}</span></div>
          {damageWaiver && (
            <div className="flex justify-between"><span>Damage Waiver (10%)</span><span>${bd.damageWaiver.toFixed(2)}</span></div>
          )}
          {bd.deliveryFee > 0 ? (
            <div className="flex justify-between">
              <span>Delivery{zoneCity ? ` — ${zoneCity}` : ""}</span>
              <span>${bd.deliveryFee.toFixed(2)}</span>
            </div>
          ) : (
            <div className="flex justify-between text-green-700 dark:text-green-400">
              <span>Delivery{zoneCity ? ` — ${zoneCity}` : ""}</span>
              <span>Free</span>
            </div>
          )}
          <div className="flex justify-between"><span>{salesTaxLabel()}</span><span>${bd.tax.toFixed(2)}</span></div>
          <div className="border-t border-border mt-2 pt-2 space-y-1">
            <div
              data-testid="card-price"
              className={cn("flex justify-between gap-2", choice === "card_on_file" ? "font-semibold" : "text-muted-foreground")}
            >
              <span>Pay by card: ${both.card.total.toFixed(2)}</span>
              {choice === "card_on_file" && <span className="text-xs font-normal text-primary self-center">Selected</span>}
            </div>
            <div
              data-testid="cash-price"
              className={cn("flex justify-between gap-2", choice === "cash_on_delivery" ? "font-semibold" : "text-muted-foreground")}
            >
              <span>
                Pay cash on delivery: ${both.cash.total.toFixed(2)}{" "}
                <span className="text-green-700 dark:text-green-400 font-semibold">(save ${both.cashSavings.toFixed(2)})</span>
              </span>
              {choice === "cash_on_delivery" && <span className="text-xs font-normal text-primary self-center">Selected</span>}
            </div>
          </div>
          <div className="flex justify-between text-muted-foreground pt-1"><span>Charged today</span><span>${DEPOSIT_CHARGE.toFixed(2)}</span></div>
          <div className="flex justify-between text-muted-foreground">
            <span>{choice === "cash_on_delivery" ? "Remaining balance (cash on delivery)" : "Remaining balance (charged the week of your event)"}</span>
            <span>${balance.toFixed(2)}</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-1">A $5.45 non-refundable deposit is due today to secure your date. Choose how you'd like to handle the remaining balance below.</p>
        <TaxExemptNote />
      </div>

      <div className="rounded-md border border-border p-3 space-y-2">
        <p className="text-sm font-semibold">Cancellation Policy</p>
        <p className="text-xs text-muted-foreground">
          All reservations are considered final upon booking. Cancellations are not permitted once a reservation is confirmed. In the event of severe weather, a declared weather emergency, or other acts of nature affecting your event area, cancellations or reschedules will be accommodated at no charge — please contact us directly in those situations. By confirming this reservation, you authorize Orlando Inflatables LLC to charge your card a $50 cancellation fee in the event of a cancellation outside of weather-related circumstances.
        </p>
        <div className={cn(
          "flex items-start gap-2 pt-1 -mx-1 px-1 rounded-md transition-colors",
          !agreed && "animate-pulse ring-2 ring-primary/60 bg-primary/5"
        )}>
          <Checkbox
            id="cancel-policy"
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(checked === true)}
            className="mt-0.5"
          />
          <Label htmlFor="cancel-policy" className="text-xs font-normal leading-relaxed cursor-pointer">
            I have read and agree to the Orlando Inflatables cancellation policy. I understand my reservation is non-refundable and authorize a $50 cancellation fee if applicable.
          </Label>
        </div>
      </div>

      <div className="space-y-2" role="radiogroup" aria-label="Payment plan">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold">Choose your payment plan</p>
          <p className="text-xs text-muted-foreground">Select one of the options below to continue.</p>
        </div>
        <Option
          value="card_on_file"
          label="Reserve with $5.45, remaining balance charged the week of your event"
          amount="$5.45"
          badge="Charged today: $5.45"
          sub="We'll charge your card the week of your event for the remaining balance"
          popular
        />
        <Option
          value="cash_on_delivery"
          label="Reserve with $5.45, pay balance in cash on delivery"
          amount="$5.45"
          badge="Charged today: $5.45"
          sub="Bring exact cash for the remaining balance on event day"
        />
        {choice === "card_on_file" && (
          <p className="text-xs text-muted-foreground mt-2">
            By providing your card, you authorize Orlando Inflatables to charge
            your card for the remaining balance of your booking the week of your event.
          </p>
        )}
      </div>

      <div className="flex justify-between gap-2 pt-2">
        <Button variant="outline" onClick={onBack} disabled={loading}>Back</Button>
        <div className="flex flex-col items-end gap-2">
          {belowMinimum && (
            <p className="text-sm font-medium text-destructive text-right">
              Order minimum is ${ORDER_MINIMUM}. Please add ${minimumShortfall.toFixed(2)} more to continue.
            </p>
          )}
          <Button
            onClick={startPayment}
            disabled={loading || !agreed || belowMinimum}
            className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
          >
            {loading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading...</>) : "Confirm Reservation"}
          </Button>
        </div>
      </div>
    </div>
  );
}
