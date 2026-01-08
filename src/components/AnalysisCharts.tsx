import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip, RadarChart, PolarGrid, PolarAngleAxis, Radar } from "recharts";

interface AnalysisChartsProps {
  indicators: Array<{
    label: string;
    detected: boolean;
    severity: "low" | "medium" | "high";
  }>;
  authenticityScore: number;
}

const AnalysisCharts = ({ indicators, authenticityScore }: AnalysisChartsProps) => {
  const barData = indicators.map((ind) => ({
    name: ind.label.split(" ")[0],
    fullName: ind.label,
    value: ind.detected ? (ind.severity === "high" ? 90 : ind.severity === "medium" ? 60 : 30) : 10,
    detected: ind.detected,
    severity: ind.severity,
  }));

  const radarData = [
    { subject: "Authenticity", value: authenticityScore, fullMark: 100 },
    { subject: "Language", value: indicators.find(i => i.label.includes("Generic"))?.detected ? 35 : 85, fullMark: 100 },
    { subject: "Behavior", value: indicators.find(i => i.label.includes("Bot"))?.detected ? 25 : 90, fullMark: 100 },
    { subject: "Content", value: indicators.find(i => i.label.includes("Quality"))?.detected ? 40 : 80, fullMark: 100 },
    { subject: "Intent", value: indicators.find(i => i.label.includes("Spam"))?.detected ? 20 : 85, fullMark: 100 },
  ];

  const getBarColor = (detected: boolean, severity: string) => {
    if (!detected) return "hsl(160, 84%, 40%)";
    if (severity === "high") return "hsl(0, 85%, 55%)";
    if (severity === "medium") return "hsl(45, 93%, 47%)";
    return "hsl(215, 20%, 55%)";
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Bar Chart - Threat Levels */}
      <div className="cyber-card p-6">
        <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary" />
          Threat Level Analysis
        </h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 10 }}>
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={70}
                tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
                        <p className="text-sm font-medium text-foreground">{data.fullName}</p>
                        <p className={`text-xs mt-1 ${data.detected ? "text-destructive" : "text-success"}`}>
                          {data.detected ? `Detected (${data.severity})` : "Not detected"}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.detected, entry.severity)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-center gap-4 mt-4 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-success" />
            Clear
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-warning" />
            Medium
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-destructive" />
            High Risk
          </span>
        </div>
      </div>

      {/* Radar Chart - Trust Dimensions */}
      <div className="cyber-card p-6">
        <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary" />
          Trust Dimensions
        </h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
              <PolarGrid 
                stroke="hsl(222, 30%, 18%)" 
                strokeDasharray="3 3"
              />
              <PolarAngleAxis 
                dataKey="subject" 
                tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }}
              />
              <Radar
                name="Trust Score"
                dataKey="value"
                stroke="hsl(187, 100%, 50%)"
                fill="hsl(187, 100%, 50%)"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-center text-muted-foreground mt-2">
          Higher coverage = more trustworthy
        </p>
      </div>
    </div>
  );
};

export default AnalysisCharts;
