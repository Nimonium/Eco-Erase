import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DeviceSelector, devices } from "@/components/DeviceSelector";
import { SecureWipeProgress } from "@/components/SecureWipeProgress";
import { CertificateGenerator, WipeCertificate } from "@/components/CertificateGenerator";
import { CertificateVerifier } from "@/components/CertificateVerifier";
import { Shield, Zap, LogOut, User, AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { useState, useEffect } from "react";

const Index = () => {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState("");
  const [pendingDevice, setPendingDevice] = useState("");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmedWipe, setConfirmedWipe] = useState(false);
  const [isWiping, setIsWiping] = useState(false);
  const [progress, setProgress] = useState(0);
  const [wipeComplete, setWipeComplete] = useState(false);
  const [certificate, setCertificate] = useState<WipeCertificate | null>(null);
  const navigate = useNavigate();

  // Auth state management
  useEffect(() => {
    // Check for existing session
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
      
      if (!session) {
        navigate("/auth");
      }
    };
    
    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast({
          title: "Logout Error",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Session Terminated",
          description: "You have been securely logged out",
        });
      }
    } catch (error) {
      toast({
        title: "System Error",
        description: "An unexpected error occurred during logout",
        variant: "destructive",
      });
    }
  };

  const startWipe = async () => {
    if (!selectedDevice) {
      toast({
        title: "No Device Selected",
        description: "Please select a device to wipe before starting.",
        variant: "destructive",
      });
      return;
    }

    setIsWiping(true);
    setProgress(0);
    setWipeComplete(false);
    setCertificate(null);

    // Simulate wiping process
    const duration = 5000; // 5 seconds
    const interval = 50; // Update every 50ms
    const steps = duration / interval;
    for (let i = 0; i <= steps; i++) {
      await new Promise(resolve => setTimeout(resolve, interval));
      setProgress((i / steps) * 100);
    }

    // Generate certificate
    const device = devices.find(d => d.id === selectedDevice);
    const cert: WipeCertificate = {
      deviceId: selectedDevice,
      deviceSerial: device?.serialNumber || "UNKNOWN",
      wipeMethod: "NIST SP 800-88 Rev. 1 - Secure Data Sanitization",
      dateTime: new Date().toISOString(),
      hash: generateSHA256Hash(),
      operator: "EcoErase",
      status: "completed",
    };

    setCertificate(cert);
    setWipeComplete(true);
    setIsWiping(false);

    toast({
      title: "Wipe Completed Successfully",
      description: "Device has been securely wiped and certificates are ready.",
    });
  };
  
  const generateSHA256Hash = (): string => {
    const chars = '0123456789abcdef';
    return Array.from({ length: 64 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  };
 
  const downloadCertificate = (format: "pdf" | "json") => {
    if (!certificate) return;

    if (format === "json") {
      const blob = new Blob([JSON.stringify(certificate, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "wipe_certificate.json";
      a.click();
      URL.revokeObjectURL(url);
    } else {
      // Simulate PDF download
      toast({
        title: "PDF Generated",
        description: "Certificate PDF would be downloaded in a real implementation.",
      });
    }
  };
  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Shield className="w-12 h-12 text-primary shadow-glow mx-auto animate-pulse-glow" />
          <p className="text-muted-foreground">Authenticating access...</p>
        </div>
      </div>
    );
  }

  // Don't render if no user (will redirect to auth)
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary shadow-glow" />
              <div>
                <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  EcoErase
                </h1>
                <p className="text-muted-foreground">
                  Secure, Verifiable, and Compliant Data Erasure
                </p>
              </div>
            </div>
            
            {/* User Info & Logout */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <User className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Operator:</span>
                <span className="font-mono text-primary">{user.email}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 space-y-8">
        <div className="text-center mb-8">
          <p className="text-lg text-foreground mb-2">
            Professional-grade data sanitization simulation with NIST SP 800-88 Rev. 1 compliance.
          </p>
          <p className="text-muted-foreground">
            Generate verifiable certificates for audit and compliance requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Device Selection & Wipe Control */}
          <Card className="bg-card border-border shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Zap className="w-5 h-5 text-primary" />
                Device Selection & Wipe Control
              </CardTitle>
              <CardDescription>
                Select a target device and initiate secure data wiping process
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <DeviceSelector
                value={selectedDevice}
                onValueChange={(value) => {
                  setPendingDevice(value);
                  setShowConfirmDialog(true);
                }}
                disabled={isWiping}
              />

              <SecureWipeProgress
                progress={progress}
                isActive={isWiping}
              />

              <div className="flex gap-3">
                <Button
                  variant="cyber"
                  onClick={startWipe}
                  disabled={isWiping || !selectedDevice}
                  className="flex-1"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  {isWiping ? "Wiping in Progress..." : "Start Secure Wipe"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Certificate Generation */}
          <CertificateGenerator
            certificate={certificate}
            onDownload={downloadCertificate}
          />
        </div>

        {/* Certificate Verification */}
        <CertificateVerifier className="bg-card border-border shadow-card" />
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30 backdrop-blur mt-16">
        <div className="container mx-auto px-6 py-4 text-center text-sm text-muted-foreground">
          <p>EcoErase • Professional Data Sanitization Simulation</p>
        </div>
      </footer>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={(open) => {
        setShowConfirmDialog(open);
        if (!open) setConfirmedWipe(false); // Reset confirmation when dialog closes
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-destructive/10">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
              <AlertDialogTitle className="text-lg">Confirm Device Wipe</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="pt-4 space-y-4">
              <div className="space-y-2">
                <p className="font-medium text-foreground">You are about to wipe:</p>
                <div className="bg-muted/30 p-3 rounded-lg border border-destructive/20">
                  <p className="font-semibold">{devices.find(d => d.id === pendingDevice)?.name || 'Unknown Device'}</p>
                  <div className="mt-2 text-sm space-y-1 text-muted-foreground">
                    <p>• Serial: {devices.find(d => d.id === pendingDevice)?.serialNumber || 'N/A'}</p>
                    <p>• Type: {devices.find(d => d.id === pendingDevice)?.type || 'N/A'}</p>
                    <p>• Capacity: {devices.find(d => d.id === pendingDevice)?.capacity || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-medium text-foreground">Important:</p>
                <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
                  <li>This action will permanently erase all data on the selected device</li>
                  <li>The process cannot be stopped once started</li>
                  <li>A certificate of data destruction will be generated</li>
                </ul>
              </div>

              <div className="flex items-start space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="confirm-wipe"
                  checked={confirmedWipe}
                  onChange={(e) => setConfirmedWipe(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-gray-300 text-destructive focus:ring-destructive"
                />
                <label htmlFor="confirm-wipe" className="text-sm text-foreground">
                  I understand this action is irreversible and I have backed up any important data
                </label>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:flex sm:flex-row-reverse sm:space-x-2">
            <AlertDialogCancel className="mt-0">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                setSelectedDevice(pendingDevice);
                setShowConfirmDialog(false);
                setConfirmedWipe(false);
              }}
              disabled={!confirmedWipe}
              className="bg-destructive hover:bg-destructive/90 disabled:opacity-50 disabled:pointer-events-none"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Confirm Wipe
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Index;
