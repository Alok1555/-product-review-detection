import { useState } from "react";
import { Search, Trash2, FileText, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AuthenticityGauge from "./AuthenticityGauge";
import ManipulationIndicator from "./ManipulationIndicator";
import VerdictBadge from "./VerdictBadge";
import ScanAnimation from "./ScanAnimation";
import AnalysisCharts from "./AnalysisCharts";
import PlatformRecommendations from "./PlatformRecommendations";

interface AnalysisResult {
  authenticityScore: number;
  verdict: "genuine" | "suspicious" | "fake";
  confidence: number;
  indicators: Array<{
    label: string;
    detected: boolean;
    severity: "low" | "medium" | "high";
    description: string;
  }>;
}

const ReviewAnalyzer = () => {
  const [reviewText, setReviewText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanStatus, setScanStatus] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const analyzeReview = async () => {
    if (!reviewText.trim()) return;

    setIsAnalyzing(true);
    setResult(null);

    const statuses = [
      "Initializing pattern analysis...",
      "Scanning linguistic markers...",
      "Detecting bot signatures...",
      "Analyzing sentiment patterns...",
      "Cross-referencing attack vectors...",
      "Compiling threat assessment...",
    ];

    for (const status of statuses) {
      setScanStatus(status);
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    const mockAnalysis = generateMockAnalysis(reviewText);
    
    setResult(mockAnalysis);
    setIsAnalyzing(false);
  };

  const generateMockAnalysis = (text: string): AnalysisResult => {
    const wordCount = text.split(/\s+/).length;
    const hasExclamation = text.includes("!");
    const allCaps = text === text.toUpperCase() && text.length > 10;
    const hasRepetition = /(.)\1{3,}/.test(text);
    const isVeryShort = wordCount < 5;
    const hasGenericPhrases = /best ever|amazing product|highly recommend|waste of money|terrible|perfect|love it/i.test(text);
    const hasSuspiciousPatterns = /click here|buy now|limited time|act fast/i.test(text);
    
    let score = 75;
    
    if (isVeryShort) score -= 20;
    if (allCaps) score -= 15;
    if (hasRepetition) score -= 10;
    if (hasGenericPhrases) score -= 10;
    if (hasSuspiciousPatterns) score -= 25;
    if (wordCount > 30 && !hasGenericPhrases) score += 10;
    
    score = Math.max(5, Math.min(95, score));

    const indicators = [
      {
        label: "Bot-Generated Content",
        detected: hasRepetition || hasSuspiciousPatterns,
        severity: "high" as const,
        description: "Patterns typical of automated or scripted content",
      },
      {
        label: "Generic Phrasing",
        detected: hasGenericPhrases,
        severity: "medium" as const,
        description: "Contains commonly recycled review templates",
      },
      {
        label: "Emotional Manipulation",
        detected: allCaps || (hasExclamation && text.split("!").length > 3),
        severity: "medium" as const,
        description: "Excessive emotional triggers or urgency indicators",
      },
      {
        label: "Low Content Quality",
        detected: isVeryShort,
        severity: "low" as const,
        description: "Insufficient detail for genuine experience sharing",
      },
      {
        label: "Spam Indicators",
        detected: hasSuspiciousPatterns,
        severity: "high" as const,
        description: "Contains promotional or spam-like language",
      },
    ];

    const detectedCount = indicators.filter((i) => i.detected).length;
    
    let verdict: "genuine" | "suspicious" | "fake";
    if (score >= 70 && detectedCount <= 1) {
      verdict = "genuine";
    } else if (score >= 40 || detectedCount <= 2) {
      verdict = "suspicious";
    } else {
      verdict = "fake";
    }

    return {
      authenticityScore: score,
      verdict,
      confidence: Math.round(70 + Math.random() * 25),
      indicators,
    };
  };

  const clearAnalysis = () => {
    setReviewText("");
    setResult(null);
  };

  const loadSample = () => {
    const samples = [
      "This product changed my life! I've been using it for 3 months now and the quality is exceptional. The customer service was responsive when I had questions about sizing. Would definitely recommend to anyone looking for a reliable option.",
      "AMAZING!!! BEST THING EVER!!!! BUY NOW!!!! LIMITED TIME OFFER!!!! CLICK HERE!!!!",
      "ok",
      "Received the item yesterday. It works as described but shipping took longer than expected. Pretty average overall, nothing special but does the job.",
    ];
    setReviewText(samples[Math.floor(Math.random() * samples.length)]);
    setResult(null);
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 mb-4">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-mono uppercase tracking-wider text-primary">
            Threat Detection Active
          </span>
        </div>
        <h1 className="text-4xl font-bold text-gradient-cyber">
          Review Authenticity Analyzer
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Advanced AI-powered detection system for identifying fake reviews, bot-generated content, and coordinated manipulation attacks.
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="analyze" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="analyze" className="font-mono">
            <Search className="w-4 h-4 mr-2" />
            Analyze Review
          </TabsTrigger>
          <TabsTrigger value="platforms" className="font-mono">
            <Lightbulb className="w-4 h-4 mr-2" />
            Platform Guide
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analyze" className="space-y-6">
          {/* Input Section */}
          <div className="cyber-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Review Content
              </label>
              <Button
                variant="ghost"
                size="sm"
                onClick={loadSample}
                className="text-xs font-mono text-primary hover:text-primary/80"
              >
                Load Sample
              </Button>
            </div>
            <Textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Paste the review content here for analysis..."
              className="min-h-[150px] bg-muted/50 border-border font-mono text-sm resize-none focus:ring-2 focus:ring-primary/50"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-mono">
                {reviewText.split(/\s+/).filter(Boolean).length} words
              </span>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={clearAnalysis}
                  disabled={!reviewText && !result}
                  className="font-mono"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear
                </Button>
                <Button
                  onClick={analyzeReview}
                  disabled={!reviewText.trim() || isAnalyzing}
                  className="font-mono bg-primary text-primary-foreground hover:bg-primary/90 cyber-glow"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Analyze Review
                </Button>
              </div>
            </div>
          </div>

          {/* Analysis Progress */}
          {isAnalyzing && <ScanAnimation status={scanStatus} />}

          {/* Results Section */}
          {result && !isAnalyzing && (
            <div className="space-y-6 animate-fade-in">
              {/* Verdict */}
              <VerdictBadge verdict={result.verdict} confidence={result.confidence} />

              {/* Charts */}
              <AnalysisCharts 
                indicators={result.indicators} 
                authenticityScore={result.authenticityScore} 
              />

              {/* Score and Indicators Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Authenticity Score */}
                <div className="cyber-card p-6">
                  <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-6 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    Authenticity Score
                  </h3>
                  <AuthenticityGauge score={result.authenticityScore} />
                </div>

                {/* Manipulation Indicators */}
                <div className="cyber-card p-6">
                  <ManipulationIndicator indicators={result.indicators} />
                </div>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="platforms">
          <PlatformRecommendations />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ReviewAnalyzer;
