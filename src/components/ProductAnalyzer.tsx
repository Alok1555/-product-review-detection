import { useState } from "react";
import { Link2, Search, Trash2, Lightbulb, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import ScanAnimation from "./ScanAnimation";
import PlatformRecommendations from "./PlatformRecommendations";
import ProductResultsView from "./ProductResultsView";
import { scrapeProductReviews, analyzeProductReviews, ProductAnalysisResult } from "@/lib/api/productReviews";

const ProductAnalyzer = () => {
  const [productUrl, setProductUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanStatus, setScanStatus] = useState("");
  const [result, setResult] = useState<ProductAnalysisResult | null>(null);
  const { toast } = useToast();

  const analyzeProduct = async () => {
    if (!productUrl.trim()) return;

    setIsAnalyzing(true);
    setResult(null);

    const statuses = [
      "Connecting to product page...",
      "Extracting review data...",
      "Scanning for manipulation patterns...",
      "Analyzing authenticity signals...",
      "Cross-referencing behavior patterns...",
      "Compiling threat assessment...",
    ];

    // Start status updates
    let statusIndex = 0;
    const statusInterval = setInterval(() => {
      if (statusIndex < statuses.length) {
        setScanStatus(statuses[statusIndex]);
        statusIndex++;
      }
    }, 1500);

    try {
      // Scrape the product reviews
      const scrapeResult = await scrapeProductReviews(productUrl);

      if (!scrapeResult.success || !scrapeResult.data) {
        clearInterval(statusInterval);
        setIsAnalyzing(false);
        toast({
          title: "Scraping Failed",
          description: scrapeResult.error || "Could not extract reviews from this URL. Try a different product page.",
          variant: "destructive",
        });
        return;
      }

      const productData = scrapeResult.data;

      if (productData.reviews.length === 0) {
        clearInterval(statusInterval);
        setIsAnalyzing(false);
        toast({
          title: "No Reviews Found",
          description: "Could not find any reviews on this product page. Try a product with customer reviews.",
          variant: "destructive",
        });
        return;
      }

      // Analyze the reviews
      setScanStatus("Analyzing review authenticity...");
      const analysisResult = analyzeProductReviews(productData);

      clearInterval(statusInterval);
      setResult(analysisResult);
      setIsAnalyzing(false);

      toast({
        title: "Analysis Complete",
        description: `Analyzed ${analysisResult.summary.totalReviews} reviews from ${productData.platform}`,
      });
    } catch (error) {
      clearInterval(statusInterval);
      setIsAnalyzing(false);
      console.error("Analysis error:", error);
      toast({
        title: "Analysis Failed",
        description: "An error occurred while analyzing the product. Please try again.",
        variant: "destructive",
      });
    }
  };

  const clearAnalysis = () => {
    setProductUrl("");
    setResult(null);
  };

  const loadSample = () => {
    const samples = [
      "https://www.amazon.com/dp/B0BSHF7WHW",
      "https://www.amazon.in/dp/B0CHX3QBCH",
      "https://www.flipkart.com/apple-iphone-15-blue-128-gb/p/itm6ac6485515ae4",
    ];
    setProductUrl(samples[Math.floor(Math.random() * samples.length)]);
    setResult(null);
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 mb-4">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-mono uppercase tracking-wider text-primary">
            Product Review Scanner
          </span>
        </div>
        <h1 className="text-4xl font-bold text-gradient-cyber">
          Product Review Analyzer
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Paste a product link to analyze all reviews and detect fake ratings, bot-generated content, and manipulation patterns.
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="analyze" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="analyze" className="font-mono">
            <BarChart3 className="w-4 h-4 mr-2" />
            Analyze Product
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
                <Link2 className="w-4 h-4" />
                Product URL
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
            <Input
              type="url"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              placeholder="https://www.amazon.com/dp/... or any product page URL"
              className="bg-muted/50 border-border font-mono text-sm focus:ring-2 focus:ring-primary/50"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-mono">
                Supports Amazon, Flipkart, and other e-commerce sites
              </span>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={clearAnalysis}
                  disabled={!productUrl && !result}
                  className="font-mono"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear
                </Button>
                <Button
                  onClick={analyzeProduct}
                  disabled={!productUrl.trim() || isAnalyzing}
                  className="font-mono bg-primary text-primary-foreground hover:bg-primary/90 cyber-glow"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Analyze Reviews
                </Button>
              </div>
            </div>
          </div>

          {/* Analysis Progress */}
          {isAnalyzing && <ScanAnimation status={scanStatus} />}

          {/* Results Section */}
          {result && !isAnalyzing && <ProductResultsView result={result} />}
        </TabsContent>

        <TabsContent value="platforms">
          <PlatformRecommendations />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProductAnalyzer;
