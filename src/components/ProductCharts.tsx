import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LabelList,
} from "recharts";
import { AnalyzedReview } from "@/lib/api/productReviews";
import { AlertTriangle, CheckCircle2, XCircle, TrendingUp, TrendingDown } from "lucide-react";

interface ProductChartsProps {
  summary: {
    genuineCount: number;
    suspiciousCount: number;
    fakeCount: number;
    averageAuthenticityScore: number;
  };
  analyzedReviews: AnalyzedReview[];
}

// Detailed descriptions for each issue type
const issueDescriptions: Record<string, { description: string; severity: string; icon: string }> = {
  "Generic Phrases": {
    description: "Overused marketing phrases that lack specific product details",
    severity: "medium",
    icon: "📝",
  },
  "Excessive Superlatives": {
    description: "Unrealistic praise with too many superlatives like 'best ever', 'perfect'",
    severity: "medium",
    icon: "⭐",
  },
  "Repetitive Patterns": {
    description: "Similar sentence structures or phrases seen across multiple reviews",
    severity: "high",
    icon: "🔄",
  },
  "Verified Purchase": {
    description: "Review from a confirmed purchase transaction",
    severity: "positive",
    icon: "✅",
  },
  "Short Review": {
    description: "Very brief review lacking substantive content",
    severity: "low",
    icon: "📏",
  },
  "Keyword Stuffing": {
    description: "Unnatural repetition of product name or features for SEO",
    severity: "high",
    icon: "🔤",
  },
  "Emotional Manipulation": {
    description: "Appeals to emotion rather than providing factual information",
    severity: "medium",
    icon: "😢",
  },
  "Promotional Language": {
    description: "Language that sounds like advertising rather than genuine feedback",
    severity: "high",
    icon: "📣",
  },
};

const ProductCharts = ({ summary, analyzedReviews }: ProductChartsProps) => {
  const totalReviews = summary.genuineCount + summary.suspiciousCount + summary.fakeCount;
  
  // Pie chart data for verdict distribution with percentages
  const pieData = [
    { 
      name: "Genuine", 
      value: summary.genuineCount, 
      color: "hsl(160, 84%, 40%)",
      percentage: totalReviews > 0 ? ((summary.genuineCount / totalReviews) * 100).toFixed(1) : 0,
    },
    { 
      name: "Suspicious", 
      value: summary.suspiciousCount, 
      color: "hsl(45, 93%, 47%)",
      percentage: totalReviews > 0 ? ((summary.suspiciousCount / totalReviews) * 100).toFixed(1) : 0,
    },
    { 
      name: "Fake", 
      value: summary.fakeCount, 
      color: "hsl(0, 85%, 55%)",
      percentage: totalReviews > 0 ? ((summary.fakeCount / totalReviews) * 100).toFixed(1) : 0,
    },
  ].filter(d => d.value > 0);

  // Enhanced score distribution with more granular ranges
  const scoreRanges = [
    { range: "0-20", label: "Very Low", min: 0, max: 20, color: "hsl(0, 85%, 55%)", description: "High probability of being fake" },
    { range: "21-40", label: "Low", min: 21, max: 40, color: "hsl(15, 80%, 50%)", description: "Likely manipulated or suspicious" },
    { range: "41-60", label: "Medium", min: 41, max: 60, color: "hsl(45, 93%, 47%)", description: "Some concerns detected" },
    { range: "61-80", label: "Good", min: 61, max: 80, color: "hsl(90, 60%, 45%)", description: "Mostly authentic signals" },
    { range: "81-100", label: "Excellent", min: 81, max: 100, color: "hsl(160, 84%, 40%)", description: "Strong authenticity indicators" },
  ];

  const scoreDistribution = scoreRanges.map(({ range, label, min, max, color, description }) => {
    const count = analyzedReviews.filter(
      r => r.authenticityScore >= min && r.authenticityScore <= max
    ).length;
    return {
      range,
      label,
      count,
      color,
      description,
      percentage: totalReviews > 0 ? ((count / totalReviews) * 100).toFixed(1) : 0,
    };
  });

  // Indicator frequency with detailed breakdown
  const indicatorCounts: Record<string, { count: number; severity: string }> = {};
  analyzedReviews.forEach(review => {
    review.indicators.forEach(indicator => {
      if (indicator.detected) {
        if (!indicatorCounts[indicator.label]) {
          indicatorCounts[indicator.label] = { count: 0, severity: indicator.severity };
        }
        indicatorCounts[indicator.label].count++;
      }
    });
  });

  const indicatorData = Object.entries(indicatorCounts)
    .map(([name, { count, severity }]) => ({
      name,
      count,
      severity,
      percentage: totalReviews > 0 ? ((count / totalReviews) * 100).toFixed(1) : 0,
      ...(issueDescriptions[name] || { description: "Potential manipulation indicator", icon: "⚠️" }),
    }))
    .sort((a, b) => b.count - a.count);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "hsl(0, 85%, 55%)";
      case "medium": return "hsl(45, 93%, 47%)";
      case "low": return "hsl(200, 80%, 50%)";
      default: return "hsl(215, 20%, 55%)";
    }
  };

  // Calculate trust score
  const trustScore = summary.averageAuthenticityScore;
  const trustLevel = trustScore >= 70 ? "high" : trustScore >= 40 ? "medium" : "low";

  return (
    <div className="space-y-6">
      {/* Trust Overview */}
      <div className="cyber-card p-6">
        <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary" />
          Trust Overview
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-success/10 border border-success/30 text-center">
            <CheckCircle2 className="w-6 h-6 text-success mx-auto mb-2" />
            <div className="text-2xl font-bold text-success">{summary.genuineCount}</div>
            <div className="text-xs text-muted-foreground">Genuine Reviews</div>
            <div className="text-xs text-success mt-1">{pieData.find(d => d.name === "Genuine")?.percentage || 0}%</div>
          </div>
          <div className="p-4 rounded-lg bg-warning/10 border border-warning/30 text-center">
            <AlertTriangle className="w-6 h-6 text-warning mx-auto mb-2" />
            <div className="text-2xl font-bold text-warning">{summary.suspiciousCount}</div>
            <div className="text-xs text-muted-foreground">Suspicious Reviews</div>
            <div className="text-xs text-warning mt-1">{pieData.find(d => d.name === "Suspicious")?.percentage || 0}%</div>
          </div>
          <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-center">
            <XCircle className="w-6 h-6 text-destructive mx-auto mb-2" />
            <div className="text-2xl font-bold text-destructive">{summary.fakeCount}</div>
            <div className="text-xs text-muted-foreground">Fake Reviews</div>
            <div className="text-xs text-destructive mt-1">{pieData.find(d => d.name === "Fake")?.percentage || 0}%</div>
          </div>
          <div className={`p-4 rounded-lg text-center ${
            trustLevel === "high" 
              ? "bg-success/10 border border-success/30" 
              : trustLevel === "medium" 
                ? "bg-warning/10 border border-warning/30" 
                : "bg-destructive/10 border border-destructive/30"
          }`}>
            {trustLevel === "high" ? (
              <TrendingUp className="w-6 h-6 text-success mx-auto mb-2" />
            ) : (
              <TrendingDown className={`w-6 h-6 mx-auto mb-2 ${trustLevel === "medium" ? "text-warning" : "text-destructive"}`} />
            )}
            <div className={`text-2xl font-bold ${
              trustLevel === "high" ? "text-success" : trustLevel === "medium" ? "text-warning" : "text-destructive"
            }`}>
              {trustScore.toFixed(0)}%
            </div>
            <div className="text-xs text-muted-foreground">Avg. Trust Score</div>
            <div className={`text-xs mt-1 ${
              trustLevel === "high" ? "text-success" : trustLevel === "medium" ? "text-warning" : "text-destructive"
            }`}>
              {trustLevel === "high" ? "Trustworthy" : trustLevel === "medium" ? "Use Caution" : "High Risk"}
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Verdict Distribution Pie Chart */}
        <div className="cyber-card p-6">
          <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Verdict Distribution
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
                          <p className="text-sm font-medium text-foreground">
                            {data.name} Reviews
                          </p>
                          <p className="text-lg font-bold" style={{ color: data.color }}>
                            {data.value} ({data.percentage}%)
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 mt-2">
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-success" />
              <span className="text-sm">Genuine</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-warning" />
              <span className="text-sm">Suspicious</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-destructive" />
              <span className="text-sm">Fake</span>
            </span>
          </div>
        </div>

        {/* Score Distribution Bar Chart */}
        <div className="cyber-card p-6">
          <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Authenticity Score Distribution
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreDistribution} margin={{ left: -10, right: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  angle={-20}
                  textAnchor="end"
                />
                <YAxis
                  tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-card border border-border rounded-lg p-4 shadow-lg max-w-xs">
                          <p className="text-sm font-medium text-foreground mb-1">
                            {data.label} ({data.range}%)
                          </p>
                          <p className="text-lg font-bold" style={{ color: data.color }}>
                            {data.count} reviews ({data.percentage}%)
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            {data.description}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {scoreDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                  <LabelList dataKey="count" position="top" fill="hsl(215, 20%, 55%)" fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* Score Legend */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-2 text-xs">
            {scoreRanges.map(range => (
              <span key={range.range} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: range.color }} />
                {range.range}%
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Detected Issues - Detailed Breakdown */}
      {indicatorData.length > 0 && (
        <div className="cyber-card p-6">
          <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Detected Issues Analysis
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            The following manipulation indicators were found across the analyzed reviews. Higher counts indicate more widespread issues.
          </p>
          
          <div className="grid gap-3">
            {indicatorData.map((indicator, index) => (
              <div 
                key={indicator.name}
                className="p-4 rounded-lg bg-muted/30 border border-border hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <span className="text-xl mt-0.5">{indicator.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-foreground">{indicator.name}</h4>
                        <span 
                          className="text-xs px-2 py-0.5 rounded-full border"
                          style={{ 
                            backgroundColor: `${getSeverityColor(indicator.severity)}15`,
                            borderColor: `${getSeverityColor(indicator.severity)}40`,
                            color: getSeverityColor(indicator.severity),
                          }}
                        >
                          {indicator.severity} severity
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{indicator.description}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold" style={{ color: getSeverityColor(indicator.severity) }}>
                      {indicator.count}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {indicator.percentage}% of reviews
                    </div>
                  </div>
                </div>
                {/* Progress bar visualization */}
                <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${Math.min(parseFloat(indicator.percentage as string) * 1.5, 100)}%`,
                      backgroundColor: getSeverityColor(indicator.severity),
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Summary Stats */}
          <div className="mt-4 p-4 rounded-lg bg-muted/50 border border-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total issues detected:</span>
              <span className="font-bold text-foreground">
                {indicatorData.reduce((sum, i) => sum + i.count, 0)} across {indicatorData.length} categories
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductCharts;
