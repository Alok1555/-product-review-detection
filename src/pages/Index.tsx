import { useEffect } from "react";
import ProductAnalyzer from "@/components/ProductAnalyzer";
import ThemeToggle from "@/components/ThemeToggle";

const Index = () => {
  // Set dark mode as default on mount
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <div className="min-h-screen bg-background grid-cyber transition-colors duration-300">
      {/* Ambient glow effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>

      {/* Theme Toggle - Fixed position */}
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>
      
      {/* Main Content */}
      <main className="relative z-10 py-12">
        <ProductAnalyzer />
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-6 mt-auto">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>Product Review Analyzer v2.0</span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            System Operational
          </span>
        </div>
      </footer>
    </div>
  );
};

export default Index;
