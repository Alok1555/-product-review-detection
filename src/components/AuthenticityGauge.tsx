import { useEffect, useState } from "react";

interface AuthenticityGaugeProps {
  score: number;
  isAnimating?: boolean;
}

const AuthenticityGauge = ({ score, isAnimating = false }: AuthenticityGaugeProps) => {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (isAnimating) {
      setDisplayScore(0);
      return;
    }
    
    const duration = 1500;
    const steps = 60;
    const increment = score / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= score) {
        setDisplayScore(score);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.round(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [score, isAnimating]);

  const getScoreColor = (value: number) => {
    if (value >= 70) return "text-success";
    if (value >= 40) return "text-warning";
    return "text-destructive";
  };

  const getGlowClass = (value: number) => {
    if (value >= 70) return "cyber-glow-success";
    if (value >= 40) return "";
    return "cyber-glow-destructive";
  };

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (displayScore / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center">
      <div className={`relative ${getGlowClass(displayScore)} rounded-full`}>
        <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="hsl(var(--muted))"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={displayScore >= 70 ? "hsl(var(--success))" : displayScore >= 40 ? "hsl(var(--warning))" : "hsl(var(--destructive))"}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold font-mono ${getScoreColor(displayScore)}`}>
            {displayScore}%
          </span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1">
            Authenticity
          </span>
        </div>
      </div>
    </div>
  );
};

export default AuthenticityGauge;
