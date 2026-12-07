import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { getSettings, subscribeAppSettings } from "@/lib/appSettings";

interface AggregateRatingSchemaProps {
  ratingValue?: string;
  reviewCount?: string;
  bestRating?: string;
  worstRating?: string;
}

// Used only when the admin setting is empty/zero.
const FALLBACK_REVIEW_COUNT = "97";

export function AggregateRatingSchema({
  ratingValue = "5.0",
  reviewCount,
  bestRating = "5",
  worstRating = "1",
}: AggregateRatingSchemaProps) {
  // Review count comes from the admin setting, same source the homepage badge uses.
  const [settingReviewsCount, setSettingReviewsCount] = useState(getSettings().googleReviewsCount);
  useEffect(() => {
    const unsub = subscribeAppSettings(() => setSettingReviewsCount(getSettings().googleReviewsCount));
    return () => { unsub(); };
  }, []);

  const effectiveReviewCount =
    reviewCount ?? (Number(settingReviewsCount) > 0 ? String(settingReviewsCount) : FALLBACK_REVIEW_COUNT);

  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Orlando Inflatables",
    "url": "https://orlandoinflatables.com",
    "telephone": "+1-407-497-1840",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": ratingValue,
      "reviewCount": effectiveReviewCount,
      "bestRating": bestRating,
      "worstRating": worstRating
    }
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(schema)}
      </script>
    </Helmet>
  );
}
