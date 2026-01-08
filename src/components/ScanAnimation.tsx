import { Loader2 } from "lucide-react";

interface ScanAnimationProps {
  status: string;
}

const ScanAnimation = ({ status }: ScanAnimationProps) => {
  return (
    <div className="cyber-card p-8 relative overflow-hidden">
      {/* Scan line effect */}
      <div className="absolute inset-0 scan-line pointer-events-none" />
      
      <div className="flex flex-col items-center gap-4 relative z-10">
        <div className="relative">
          <div className="w-20 h-20 rounded-full border-4 border-primary/30 animate-pulse" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        </div>
        
        <div className="text-center">
          <p className="font-mono text-primary text-sm uppercase tracking-wider">
            {status}
          </p>
          <div className="flex items-center justify-center gap-1 mt-2">
            {[...Array(3)].map((_, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full bg-primary animate-pulse"
                style={{ animationDelay: `${i * 200}ms` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanAnimation;
