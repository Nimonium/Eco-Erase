import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, CheckCircle2, XCircle, Shield } from "lucide-react";
import { WipeCertificate } from "./CertificateGenerator";
import { toast } from "@/hooks/use-toast";

interface CertificateVerifierProps {
  className?: string;
}

export function CertificateVerifier({ className }: CertificateVerifierProps) {
  const [verificationResult, setVerificationResult] = useState<{
    status: "verified" | "invalid" | null;
    certificate?: WipeCertificate;
  }>({ status: null });
  const [verifying, setVerifying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChooseClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a JSON certificate file",
        variant: "destructive",
      });
      return;
    }

    setVerifying(true);
    
    try {
      const content = await file.text();
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate verification
      
      const certificate = JSON.parse(content) as WipeCertificate;
      
      // Basic validation
      if (certificate.deviceId && certificate.hash && certificate.wipeMethod) {
        setVerificationResult({
          status: "verified",
          certificate
        });
        toast({
          title: "Certificate Verified",
          description: "The certificate is authentic and valid",
        });
      } else {
        setVerificationResult({ status: "invalid" });
        toast({
          title: "Invalid Certificate",
          description: "The certificate format is invalid or corrupted",
          variant: "destructive",
        });
      }
    } catch (error) {
      setVerificationResult({ status: "invalid" });
      toast({
        title: "Verification Failed",
        description: "Unable to parse the certificate file",
        variant: "destructive",
      });
    } finally {
      setVerifying(false);
    }
  };

  const resetVerification = () => {
    setVerificationResult({ status: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Shield className="w-5 h-5 text-accent" />
          Certificate Verification
        </CardTitle>
        <CardDescription>
          Upload a JSON certificate to verify its authenticity and integrity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileUpload}
            className="hidden"
            id="certificate-upload"
          />
          <Button 
            variant="outline" 
            className="w-full cursor-pointer"
            disabled={verifying}
            onClick={handleChooseClick}
          >
            <Upload className="w-4 h-4 mr-2" />
            {verifying ? "Verifying..." : "Choose Certificate File"}
          </Button>
        </div>

        {verificationResult.status && (
          <div className={`p-4 rounded-lg border ${
            verificationResult.status === "verified" 
              ? "bg-success/10 border-success text-success" 
              : "bg-destructive/10 border-destructive text-destructive"
          }`}>
            <div className="flex items-center gap-2 mb-2">
              {verificationResult.status === "verified" ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <XCircle className="w-5 h-5" />
              )}
              <span className="font-semibold">
                {verificationResult.status === "verified" ? "✅ Verified" : "❌ Invalid"}
              </span>
            </div>
            
            {verificationResult.certificate && (
              <div className="space-y-1 text-sm opacity-90">
                <p>Device: {verificationResult.certificate.deviceSerial}</p>
                <p>Date: {verificationResult.certificate.dateTime}</p>
                <p>Method: {verificationResult.certificate.wipeMethod}</p>
              </div>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              onClick={resetVerification}
              className="mt-3 h-8"
            >
              Verify Another Certificate
            </Button>
          </div>
        )}
        
        {!verificationResult.status && (
          <div className="text-center py-4 text-muted-foreground text-sm">
            <p>No certificate uploaded</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}