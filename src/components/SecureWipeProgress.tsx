import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface SecureWipeProgressProps {
  progress: number;
  isActive: boolean;
  className?: string;
}

export function SecureWipeProgress({ progress, isActive, className }: SecureWipeProgressProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Wiping Progress</span>
        <span className="text-primary font-mono">{progress.toFixed(1)}%</span>
      </div>
      <div className="relative">
        <Progress 
          value={progress} 
          className={cn(
            "h-3 bg-muted border border-border",
            isActive && "animate-pulse-glow"
          )}
        />
        {isActive && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-progress-fill" />
        )}
      </div>
      <div className="text-xs text-muted-foreground font-mono">
        {isActive ? "NIST SP 800-88 Rev. 1 - Secure Data Sanitization in Progress..." : "Ready to begin secure wipe process"}
      </div>
    </div>
  );
}