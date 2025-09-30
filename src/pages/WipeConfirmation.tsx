import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Shield, Home } from "lucide-react";

export function WipeConfirmation() {
  const navigate = useNavigate();

  // Auto-redirect to home after 10 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/");
    }, 10000);
    
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl text-center">
        <div className="bg-card rounded-2xl p-8 shadow-lg border border-border">
          <div className="flex justify-center mb-6">
            <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-full">
              <CheckCircle2 className="w-16 h-16 text-green-600 dark:text-green-400" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-foreground mb-4">Data Wipe Complete</h1>
          
          <div className="space-y-6 text-muted-foreground mb-8">
            <p className="text-lg">
              Your device has been securely wiped according to NIST SP 800-88 Rev. 1 standards.
            </p>
            
            <div className="bg-muted/50 dark:bg-muted/20 p-4 rounded-lg text-left space-y-2">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-500" />
                <span className="font-medium text-foreground">Secure Erasure Confirmed</span>
              </div>
              <p className="text-sm">
                All data has been permanently removed and cannot be recovered. A certificate of data destruction has been generated for your records.
              </p>
            </div>
            
            <p className="text-sm">
              You will be redirected to the home page in 10 seconds...
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => navigate("/")} 
              className="gap-2"
            >
              <Home className="w-4 h-4" />
              Return to Home
            </Button>
            <Button 
              variant="outline" 
              onClick={() => window.print()}
            >
              Print This Page
            </Button>
          </div>
        </div>
        
        <div className="mt-8 text-sm text-muted-foreground">
          <p>Thank you for using EcoErase for secure data sanitization.</p>
          <p className="text-xs opacity-70 mt-2">Reference ID: {crypto.randomUUID()}</p>
        </div>
      </div>
    </div>
  );
}

export default WipeConfirmation;
