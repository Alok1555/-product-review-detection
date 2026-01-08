import { supabase } from '@/integrations/supabase/client';

export interface ReviewData {
  text: string;
  rating?: number;
  author?: string;
  date?: string;
}

export interface ProductData {
  name: string;
  url: string;
  platform: string;
  overallRating?: number;
  totalReviews?: number;
  reviews: ReviewData[];
}

export interface AnalyzedReview extends ReviewData {
  authenticityScore: number;
  verdict: 'genuine' | 'suspicious' | 'fake';
  indicators: {
    label: string;
    detected: boolean;
    severity: 'low' | 'medium' | 'high';
  }[];
}

export interface ProductAnalysisResult {
  product: ProductData;
  analyzedReviews: AnalyzedReview[];
  summary: {
    totalReviews: number;
    averageAuthenticityScore: number;
    genuineCount: number;
    suspiciousCount: number;
    fakeCount: number;
    overallVerdict: 'mostly-genuine' | 'mixed' | 'mostly-fake';
    confidenceLevel: number;
  };
}

export async function scrapeProductReviews(url: string): Promise<{ success: boolean; data?: ProductData; error?: string }> {
  const { data, error } = await supabase.functions.invoke('scrape-product-reviews', {
    body: { url },
  });

  if (error) {
    console.error('Error scraping product:', error);
    return { success: false, error: error.message };
  }

  return data;
}

export function analyzeReview(text: string): AnalyzedReview {
  const wordCount = text.split(/\s+/).length;
  const hasExclamation = text.includes("!");
  const allCaps = text === text.toUpperCase() && text.length > 10;
  const hasRepetition = /(.)\1{3,}/.test(text);
  const isVeryShort = wordCount < 5;
  const hasGenericPhrases = /best ever|amazing product|highly recommend|waste of money|terrible|perfect|love it|must buy|game changer/i.test(text);
  const hasSuspiciousPatterns = /click here|buy now|limited time|act fast|discount code|use my link/i.test(text);
  const hasSpecificDetails = /after \d+ (days?|weeks?|months?)|measured|compared to|specifically|however|although|despite/i.test(text);
  const hasBalancedOpinion = /(but|however|although|on the other hand|pros|cons)/i.test(text);
  
  let score = 75;
  
  if (isVeryShort) score -= 20;
  if (allCaps) score -= 15;
  if (hasRepetition) score -= 10;
  if (hasGenericPhrases) score -= 15;
  if (hasSuspiciousPatterns) score -= 25;
  if (wordCount > 30 && !hasGenericPhrases) score += 10;
  if (hasSpecificDetails) score += 15;
  if (hasBalancedOpinion) score += 10;
  
  score = Math.max(5, Math.min(95, score));

  const indicators = [
    {
      label: "Bot-Generated",
      detected: hasRepetition || hasSuspiciousPatterns,
      severity: "high" as const,
    },
    {
      label: "Generic Phrasing",
      detected: hasGenericPhrases,
      severity: "medium" as const,
    },
    {
      label: "Emotional Manipulation",
      detected: allCaps || (hasExclamation && text.split("!").length > 3),
      severity: "medium" as const,
    },
    {
      label: "Low Quality",
      detected: isVeryShort,
      severity: "low" as const,
    },
  ];

  const detectedCount = indicators.filter((i) => i.detected).length;
  
  let verdict: 'genuine' | 'suspicious' | 'fake';
  if (score >= 70 && detectedCount <= 1) {
    verdict = 'genuine';
  } else if (score >= 40 || detectedCount <= 2) {
    verdict = 'suspicious';
  } else {
    verdict = 'fake';
  }

  return {
    text,
    authenticityScore: score,
    verdict,
    indicators,
  };
}

export function analyzeProductReviews(product: ProductData): ProductAnalysisResult {
  const analyzedReviews = product.reviews.map(review => ({
    ...analyzeReview(review.text),
    rating: review.rating,
    author: review.author,
    date: review.date,
  }));

  const genuineCount = analyzedReviews.filter(r => r.verdict === 'genuine').length;
  const suspiciousCount = analyzedReviews.filter(r => r.verdict === 'suspicious').length;
  const fakeCount = analyzedReviews.filter(r => r.verdict === 'fake').length;
  
  const averageScore = analyzedReviews.length > 0
    ? analyzedReviews.reduce((sum, r) => sum + r.authenticityScore, 0) / analyzedReviews.length
    : 0;

  const genuineRatio = analyzedReviews.length > 0 ? genuineCount / analyzedReviews.length : 0;
  
  let overallVerdict: 'mostly-genuine' | 'mixed' | 'mostly-fake';
  if (genuineRatio >= 0.7) {
    overallVerdict = 'mostly-genuine';
  } else if (genuineRatio >= 0.4) {
    overallVerdict = 'mixed';
  } else {
    overallVerdict = 'mostly-fake';
  }

  return {
    product,
    analyzedReviews,
    summary: {
      totalReviews: analyzedReviews.length,
      averageAuthenticityScore: Math.round(averageScore),
      genuineCount,
      suspiciousCount,
      fakeCount,
      overallVerdict,
      confidenceLevel: Math.min(95, 60 + analyzedReviews.length * 2),
    },
  };
}
