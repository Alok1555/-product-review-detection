import { ExternalLink, Star, AlertTriangle, CheckCircle, XCircle, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import ProductCharts from "./ProductCharts";
import { ProductAnalysisResult } from "@/lib/api/productReviews";

interface ProductResultsViewProps {
  result: ProductAnalysisResult;
}

const ProductResultsView = ({ result }: ProductResultsViewProps) => {
  const { product, analyzedReviews, summary } = result;

  const getVerdictConfig = (verdict: string) => {
    switch (verdict) {
      case 'mostly-genuine':
        return {
          icon: CheckCircle,
          label: 'Mostly Genuine',
          color: 'text-success',
          bg: 'bg-success/10 border-success/30',
          description: 'Most reviews appear authentic and trustworthy',
        };
      case 'mixed':
        return {
          icon: AlertTriangle,
          label: 'Mixed Quality',
          color: 'text-warning',
          bg: 'bg-warning/10 border-warning/30',
          description: 'Contains a mix of genuine and suspicious reviews',
        };
      case 'mostly-fake':
        return {
          icon: XCircle,
          label: 'Mostly Fake',
          color: 'text-destructive',
          bg: 'bg-destructive/10 border-destructive/30',
          description: 'High number of suspicious or fake reviews detected',
        };
      default:
        return {
          icon: AlertTriangle,
          label: 'Unknown',
          color: 'text-muted-foreground',
          bg: 'bg-muted/10 border-border',
          description: 'Unable to determine review quality',
        };
    }
  };

  const verdictConfig = getVerdictConfig(summary.overallVerdict);
  const VerdictIcon = verdictConfig.icon;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Product Info Header */}
      <div className="cyber-card p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="font-mono text-xs">
                {product.platform}
              </Badge>
              {product.overallRating && (
                <div className="flex items-center gap-1 text-sm">
                  <Star className="w-4 h-4 fill-warning text-warning" />
                  <span className="font-medium">{product.overallRating.toFixed(1)}</span>
                </div>
              )}
            </div>
            <h2 className="text-xl font-semibold text-foreground line-clamp-2">
              {product.name}
            </h2>
            <a
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline flex items-center gap-1 mt-2"
            >
              View Product <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Overall Verdict */}
      <div className={`cyber-card p-6 border ${verdictConfig.bg}`}>
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-full ${verdictConfig.bg}`}>
            <VerdictIcon className={`w-8 h-8 ${verdictConfig.color}`} />
          </div>
          <div className="flex-1">
            <h3 className={`text-2xl font-bold ${verdictConfig.color}`}>
              {verdictConfig.label}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {verdictConfig.description}
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-mono font-bold text-foreground">
              {summary.averageAuthenticityScore}%
            </div>
            <div className="text-xs text-muted-foreground">
              Authenticity Score
            </div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="cyber-card p-4 text-center">
          <div className="text-2xl font-mono font-bold text-foreground">
            {summary.totalReviews}
          </div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">
            Reviews Analyzed
          </div>
        </div>
        <div className="cyber-card p-4 text-center">
          <div className="text-2xl font-mono font-bold text-success">
            {summary.genuineCount}
          </div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">
            Genuine
          </div>
        </div>
        <div className="cyber-card p-4 text-center">
          <div className="text-2xl font-mono font-bold text-warning">
            {summary.suspiciousCount}
          </div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">
            Suspicious
          </div>
        </div>
        <div className="cyber-card p-4 text-center">
          <div className="text-2xl font-mono font-bold text-destructive">
            {summary.fakeCount}
          </div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">
            Fake
          </div>
        </div>
      </div>

      {/* Charts */}
      <ProductCharts summary={summary} analyzedReviews={analyzedReviews} />

      {/* Individual Reviews */}
      <div className="cyber-card p-6">
        <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Analyzed Reviews ({analyzedReviews.length})
        </h3>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {analyzedReviews.map((review, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  review.verdict === 'genuine'
                    ? 'bg-success/5 border-success/20'
                    : review.verdict === 'suspicious'
                    ? 'bg-warning/5 border-warning/20'
                    : 'bg-destructive/5 border-destructive/20'
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex items-center gap-2">
                    {review.rating && (
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < review.rating!
                                ? 'fill-warning text-warning'
                                : 'text-muted-foreground/30'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                    {review.author && (
                      <span className="text-xs text-muted-foreground">
                        by {review.author}
                      </span>
                    )}
                  </div>
                  <Badge
                    variant={
                      review.verdict === 'genuine'
                        ? 'default'
                        : review.verdict === 'suspicious'
                        ? 'secondary'
                        : 'destructive'
                    }
                    className="text-xs font-mono"
                  >
                    {review.authenticityScore}% • {review.verdict}
                  </Badge>
                </div>
                <p className="text-sm text-foreground line-clamp-3">
                  {review.text}
                </p>
                {review.indicators.some(i => i.detected) && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {review.indicators
                      .filter(i => i.detected)
                      .map((indicator, i) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className={`text-xs ${
                            indicator.severity === 'high'
                              ? 'border-destructive/50 text-destructive'
                              : indicator.severity === 'medium'
                              ? 'border-warning/50 text-warning'
                              : 'border-muted-foreground/50'
                          }`}
                        >
                          {indicator.label}
                        </Badge>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default ProductResultsView;
