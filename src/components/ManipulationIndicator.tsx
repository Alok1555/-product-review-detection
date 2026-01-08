import { AlertTriangle, CheckCircle, XCircle } from "lucide-react";

interface Indicator {
  label: string;
  detected: boolean;
  severity: "low" | "medium" | "high";
  description: string;
}

interface ManipulationIndicatorProps {
  indicators: Indicator[];
}

const ManipulationIndicator = ({ indicators }: ManipulationIndicatorProps) => {
  const getSeverityColor = (severity: string, detected: boolean) => {
    if (!detected) return "text-success border-success/30 bg-success/5";
    switch (severity) {
      case "high":
        return "text-destructive border-destructive/30 bg-destructive/5";
      case "medium":
        return "text-warning border-warning/30 bg-warning/5";
      default:
        return "text-muted-foreground border-border bg-muted/5";
    }
  };

  const getIcon = (detected: boolean, severity: string) => {
    if (!detected) return <CheckCircle className="w-4 h-4 text-success" />;
    if (severity === "high") return <XCircle className="w-4 h-4 text-destructive" />;
    return <AlertTriangle className="w-4 h-4 text-warning" />;
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        Manipulation Indicators
      </h3>
      <div className="space-y-2">
        {indicators.map((indicator, index) => (
          <div
            key={index}
            className={`p-3 rounded-lg border transition-all duration-300 animate-fade-in ${getSeverityColor(
              indicator.severity,
              indicator.detected
            )}`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-start gap-3">
              {getIcon(indicator.detected, indicator.severity)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm">{indicator.label}</span>
                  <span
                    className={`text-xs font-mono uppercase px-2 py-0.5 rounded ${
                      indicator.detected
                        ? indicator.severity === "high"
                          ? "bg-destructive/20 text-destructive"
                          : "bg-warning/20 text-warning"
                        : "bg-success/20 text-success"
                    }`}
                  >
                    {indicator.detected ? "Detected" : "Clear"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {indicator.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManipulationIndicator;
