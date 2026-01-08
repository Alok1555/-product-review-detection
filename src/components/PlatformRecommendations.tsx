import { ExternalLink, Shield, TrendingUp, ShoppingCart, Copy, CheckCircle2, AlertTriangle, HelpCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface SupportedPlatform {
  name: string;
  icon: string;
  exampleUrl: string;
  urlPattern: string;
  howToFind: string[];
  status: "full" | "partial" | "experimental";
}

const supportedPlatforms: SupportedPlatform[] = [
  {
    name: "Amazon",
    icon: "🛒",
    exampleUrl: "https://www.amazon.com/dp/B0BSHF7WHW",
    urlPattern: "amazon.com/dp/XXXXX or amazon.in/dp/XXXXX",
    howToFind: [
      "Go to any product page on Amazon",
      "Copy the full URL from your browser's address bar",
      "The URL should contain '/dp/' followed by a product ID",
    ],
    status: "full",
  },
  {
    name: "Flipkart",
    icon: "🛍️",
    exampleUrl: "https://www.flipkart.com/apple-iphone-15-blue-128-gb/p/itm6ac6485515ae4",
    urlPattern: "flipkart.com/product-name/p/XXXXX",
    howToFind: [
      "Open any product on Flipkart",
      "Copy the complete URL from the address bar",
      "The URL should contain '/p/' followed by a product ID",
    ],
    status: "full",
  },
  {
    name: "Other E-commerce",
    icon: "🌐",
    exampleUrl: "https://www.bestbuy.com/site/product/12345",
    urlPattern: "Any product page URL",
    howToFind: [
      "Navigate to the product's main page",
      "Make sure you're on a page that shows customer reviews",
      "Copy the full URL from your browser",
    ],
    status: "experimental",
  },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "full":
      return (
        <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-success/10 text-success border border-success/30">
          <CheckCircle2 className="w-3 h-3" />
          Fully Supported
        </span>
      );
    case "partial":
      return (
        <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/30">
          <AlertTriangle className="w-3 h-3" />
          Partial Support
        </span>
      );
    default:
      return (
        <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
          <HelpCircle className="w-3 h-3" />
          Experimental
        </span>
      );
  }
};

const PlatformRecommendations = () => {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* What URLs Do You Need? */}
      <div className="cyber-card p-6 space-y-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <ShoppingCart className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">What URL Do I Need?</h3>
            <p className="text-xs text-muted-foreground">Copy product page URLs with customer reviews</p>
          </div>
        </div>

        {/* Quick Explanation */}
        <div className="p-4 rounded-lg bg-muted/50 border border-border">
          <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
            <span className="text-lg">📋</span>
            How It Works
          </h4>
          <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
            <li>Go to any e-commerce website (Amazon, Flipkart, etc.)</li>
            <li>Find a product that has <strong>customer reviews</strong></li>
            <li>Copy the <strong>full URL</strong> from your browser's address bar</li>
            <li>Paste it in the analyzer and click "Analyze Reviews"</li>
          </ol>
        </div>

        {/* Supported Platforms */}
        <div className="space-y-3 mt-4">
          <h4 className="text-sm font-mono uppercase tracking-wider text-muted-foreground">
            Supported Platforms
          </h4>
          
          {supportedPlatforms.map((platform) => (
            <div
              key={platform.name}
              className="p-4 rounded-lg bg-card border border-border hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{platform.icon}</span>
                  <div>
                    <h4 className="font-medium text-foreground">{platform.name}</h4>
                    <p className="text-xs text-muted-foreground font-mono">{platform.urlPattern}</p>
                  </div>
                </div>
                {getStatusBadge(platform.status)}
              </div>

              {/* How to Find URL */}
              <div className="mb-3">
                <p className="text-xs font-medium text-muted-foreground mb-1.5">How to find the URL:</p>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {platform.howToFind.map((step, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-primary/10 text-primary text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Example URL */}
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs bg-muted/50 px-3 py-2 rounded border border-border font-mono text-foreground/80 truncate">
                  {platform.exampleUrl}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(platform.exampleUrl)}
                  className="shrink-0"
                >
                  {copiedUrl === platform.exampleUrl ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-success" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 mr-1.5" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pro Tips */}
      <div className="cyber-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Pro Tips for Best Results</h3>
            <p className="text-xs text-muted-foreground">Get more accurate analysis</p>
          </div>
        </div>

        <div className="grid gap-3">
          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-start gap-3">
              <span className="text-lg">⭐</span>
              <div>
                <h4 className="text-sm font-medium text-foreground">Choose Products with Many Reviews</h4>
                <p className="text-xs text-muted-foreground">
                  Products with 50+ reviews give more accurate manipulation detection results.
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-start gap-3">
              <span className="text-lg">🔗</span>
              <div>
                <h4 className="text-sm font-medium text-foreground">Use Direct Product Links</h4>
                <p className="text-xs text-muted-foreground">
                  Avoid shortened URLs or affiliate links. Use the direct product page URL.
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-start gap-3">
              <span className="text-lg">📱</span>
              <div>
                <h4 className="text-sm font-medium text-foreground">Desktop URLs Work Better</h4>
                <p className="text-xs text-muted-foreground">
                  Mobile app share links may not work. Copy URLs from a desktop browser for best results.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trusted Platforms Reference */}
      <div className="cyber-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">About Review Authenticity</h3>
            <p className="text-xs text-muted-foreground">Why fake reviews matter</p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4">
          Fake reviews can mislead consumers into buying low-quality products. Our analyzer detects common patterns used by:
        </p>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
            <h4 className="text-sm font-medium text-destructive mb-1">🤖 Bot Reviews</h4>
            <p className="text-xs text-muted-foreground">
              AI-generated or template-based reviews with repetitive language patterns.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
            <h4 className="text-sm font-medium text-destructive mb-1">💰 Incentivized Reviews</h4>
            <p className="text-xs text-muted-foreground">
              Reviews from users who received free products or discounts for positive ratings.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
            <h4 className="text-sm font-medium text-destructive mb-1">📊 Review Bombing</h4>
            <p className="text-xs text-muted-foreground">
              Coordinated attacks with many reviews posted in a short time period.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
            <h4 className="text-sm font-medium text-destructive mb-1">🎭 Fake Verified Purchases</h4>
            <p className="text-xs text-muted-foreground">
              Purchased verifications through fraudulent transactions or review farms.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlatformRecommendations;
