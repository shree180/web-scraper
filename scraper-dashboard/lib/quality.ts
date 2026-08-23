import type { ProductRow } from "./brightdata";

export interface FieldQuality {
  field: string;
  label: string;
  present: number;
  total: number;
  pct: number;
}

export interface QualityReport {
  totalRows: number;
  fields: FieldQuality[];
  avgPrice: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  avgRating: number | null;
  totalReviews: number;
  duplicates: number;
  healthScore: number;
}

const FIELDS: Array<{ key: keyof ProductRow; label: string }> = [
  { key: "title", label: "Title" },
  { key: "price", label: "Price" },
  { key: "product_url", label: "Product URL" },
  { key: "rating", label: "Rating" },
  { key: "review_count", label: "Reviews" },
  { key: "image_url", label: "Image" },
];

export function computeQuality(rows: ProductRow[]): QualityReport {
  const total = rows.length;
  const fields: FieldQuality[] = FIELDS.map(({ key, label }) => {
    const present = rows.filter((row) => {
      const v = row[key];
      return v !== null && v !== undefined && v !== "";
    }).length;
    return {
      field: String(key),
      label,
      present,
      total,
      pct: total ? Math.round((present / total) * 100) : 0,
    };
  });

  const prices = rows
    .map((r) => (typeof r.price === "object" && r.price ? r.price.value : r.price))
    .filter((p): p is number => typeof p === "number");

  const ratings = rows
    .map((r) => r.rating)
    .filter((v): v is number => typeof v === "number");

  const reviews = rows
    .map((r) => r.review_count)
    .filter((v): v is number => typeof v === "number")
    .reduce((a, b) => a + b, 0);

  const urls = new Set(rows.map((r) => r.product_url));
  const duplicates = total - urls.size;

  const healthScore = total
    ? Math.round(
        fields.reduce((sum, f) => sum + f.pct, 0) / fields.length,
      )
    : 0;

  return {
    totalRows: total,
    fields,
    avgPrice: prices.length
      ? prices.reduce((a, b) => a + b, 0) / prices.length
      : null,
    minPrice: prices.length ? Math.min(...prices) : null,
    maxPrice: prices.length ? Math.max(...prices) : null,
    avgRating: ratings.length
      ? ratings.reduce((a, b) => a + b, 0) / ratings.length
      : null,
    totalReviews: reviews,
    duplicates,
    healthScore,
  };
}

export function countTypeErrors(rows: ProductRow[]): number {
  let errors = 0;
  for (const r of rows) {
    if (r.rating !== null && typeof r.rating !== "number") errors++;
    if (r.review_count !== null && typeof r.review_count !== "number") errors++;
    if (
      r.price !== null &&
      typeof r.price !== "number" &&
      typeof r.price !== "object"
    )
      errors++;
    if (typeof r.product_url !== "string") errors++;
    if (typeof r.title !== "string") errors++;
  }
  return errors;
}
