import type { Listing, PriceInsightResult } from '../types/domain';
import { CONDITION_LABELS, POWERTRAIN_LABELS } from './businessRules';

export const PRICE_INSIGHT_DISCLAIMER =
  'Automated statistical indicator based on recent listings — not a certified appraisal.';

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const index = (sorted.length - 1) * p;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

/**
 * Pure, unit-testable Price Insights calculator.
 * Cohort: same category, make, model, year ±1, powertrain, condition.
 * Removes outliers outside [Q1 - 1.5*IQR, Q3 + 1.5*IQR].
 * - <5 samples => UNAVAILABLE
 * - 5-11 samples => RANGE_ONLY (Q1–Q3)
 * - 12+ samples => FULL_EVALUATION (Below / Within / Above typical market)
 */
export function calculatePriceInsight(
  target: Listing,
  allListings: readonly Listing[]
): PriceInsightResult {
  const cohortLabel = `${target.specs.year - 1}–${target.specs.year + 1} ${target.specs.make} ${target.specs.model} · ${POWERTRAIN_LABELS[target.specs.powertrain]} · ${CONDITION_LABELS[target.specs.condition]}`;

  if (target.priceType === 'ON_REQUEST' || target.priceEtb <= 0) {
    return {
      tier: 'UNAVAILABLE',
      sampleSize: 0,
      cohortLabel,
      askingPrice: target.priceEtb,
      disclaimer: PRICE_INSIGHT_DISCLAIMER,
    };
  }

  const cohortPrices = allListings
    .filter((item) => {
      const validStatus =
        item.status === 'PUBLISHED' || item.status === 'SOLD' || item.id === target.id;
      return (
        validStatus &&
        item.priceType !== 'ON_REQUEST' &&
        item.priceEtb > 0 &&
        item.specs.category === target.specs.category &&
        item.specs.make.toLowerCase() === target.specs.make.toLowerCase() &&
        item.specs.model.toLowerCase() === target.specs.model.toLowerCase() &&
        Math.abs(item.specs.year - target.specs.year) <= 1 &&
        item.specs.powertrain === target.specs.powertrain &&
        item.specs.condition === target.specs.condition
      );
    })
    .map((item) => item.priceEtb)
    .sort((a, b) => a - b);

  if (cohortPrices.length < 5) {
    return {
      tier: 'UNAVAILABLE',
      sampleSize: cohortPrices.length,
      cohortLabel,
      askingPrice: target.priceEtb,
      disclaimer: PRICE_INSIGHT_DISCLAIMER,
    };
  }

  // IQR outlier filtering
  const rawQ1 = percentile(cohortPrices, 0.25);
  const rawQ3 = percentile(cohortPrices, 0.75);
  const iqr = rawQ3 - rawQ1;
  const lowerFence = rawQ1 - 1.5 * iqr;
  const upperFence = rawQ3 + 1.5 * iqr;

  const cleaned = cohortPrices.filter((p) => p >= lowerFence && p <= upperFence);

  if (cleaned.length < 5) {
    return {
      tier: 'UNAVAILABLE',
      sampleSize: cleaned.length,
      cohortLabel,
      askingPrice: target.priceEtb,
      disclaimer: PRICE_INSIGHT_DISCLAIMER,
    };
  }

  const q1 = Math.round(percentile(cleaned, 0.25));
  const median = Math.round(percentile(cleaned, 0.5));
  const q3 = Math.round(percentile(cleaned, 0.75));
  const min = cleaned[0];
  const max = cleaned[cleaned.length - 1];

  if (cleaned.length < 12) {
    return {
      tier: 'RANGE_ONLY',
      sampleSize: cleaned.length,
      cohortLabel,
      q1,
      median,
      q3,
      min,
      max,
      askingPrice: target.priceEtb,
      disclaimer: PRICE_INSIGHT_DISCLAIMER,
    };
  }

  let position: 'BELOW_MARKET' | 'WITHIN_MARKET' | 'ABOVE_MARKET' = 'WITHIN_MARKET';
  if (target.priceEtb < q1) {
    position = 'BELOW_MARKET';
  } else if (target.priceEtb > q3) {
    position = 'ABOVE_MARKET';
  }

  const percentFromMedian = Math.round(((target.priceEtb - median) / median) * 100);

  return {
    tier: 'FULL_EVALUATION',
    sampleSize: cleaned.length,
    cohortLabel,
    q1,
    median,
    q3,
    min,
    max,
    askingPrice: target.priceEtb,
    position,
    percentFromMedian,
    disclaimer: PRICE_INSIGHT_DISCLAIMER,
  };
}
