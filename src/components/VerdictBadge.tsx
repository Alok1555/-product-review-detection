import { Shield, ShieldAlert, ShieldCheck } from "lucide-react";

interface VerdictBadgeProps {
  verdict: "genuine" | "suspicious" | "fake";
  confidence: number;
}

const VerdictBadge = ({ verdict, confidence }: VerdictBadgeProps) => {
  const config = {
    genuine: {
      icon: ShieldCheck,
      label: "GENUINE",
      className: "bg-success/10 border-success/40 text-success cyber-glow-success",
      description: "This review appears to be authentic",
    },
    suspicious: {
      icon: Shield,
      label: "SUSPICIOUS",
      className: "bg-warning/10 border-warning/40 text-warning",
      description: "This review shows some concerning patterns",
    },
    fake: {
      icon: ShieldAlert,
      label: "FAKE",
      className: "bg-destructive/10 border-destructive/40 text-destructive cyber-glow-destructive",
      description: "High probability of manipulation detected",
    },
  };

  const { icon: Icon, label, className, description } = config[verdict];

  return (
    <div className={`p-6 rounded-xl border-2 ${className} animate-fade-in`}>
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-full bg-current/10">
          <Icon className="w-8 h-8" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold font-mono tracking-wider">{label}</h2>
            <span className="text-sm font-mono opacity-70">
              {confidence}% confidence
            </span>
          </div>
          <p className="text-sm opacity-80 mt-1">{description}</p>
        </div>
      </div>
    </div>
  );
};

export default VerdictBadge;
