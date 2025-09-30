import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, FileText, Shield, CheckCircle2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import jsPDF from "jspdf";

export interface WipeCertificate {
  deviceId: string;
  deviceSerial: string;
  wipeMethod: string;
  dateTime: string;
  hash: string;
  operator: string;
  status: "completed";
}

interface CertificateGeneratorProps {
  certificate: WipeCertificate | null;
  onDownload: (format: "pdf" | "json") => void;
}

export function CertificateGenerator({ certificate, onDownload }: CertificateGeneratorProps) {
  const [downloading, setDownloading] = useState<"pdf" | "json" | null>(null);

  const generatePdf = (cert: WipeCertificate) => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    // Add logo or header
    doc.setFontSize(20);
    doc.setTextColor(0, 100, 0);
    doc.text('EcoErase', 20, 20);
    
    // Title
    doc.setFontSize(24);
    doc.setTextColor(0, 0, 0);
    doc.text('DATA WIPE CERTIFICATE', 105, 40, { align: 'center' });
    
    // Certificate content
    doc.setFontSize(12);
    doc.text('This is to certify that the following device has been securely wiped:', 20, 60);
    
    // Device details
    doc.setFont(undefined, 'bold');
    doc.text('Device Serial:', 30, 80);
    doc.text('Wipe Method:', 30, 90);
    doc.text('Date/Time:', 30, 100);
    doc.text('Operator:', 30, 110);
    doc.text('Verification Hash:', 30, 120);
    
    doc.setFont(undefined, 'normal');
    doc.text(cert.deviceSerial, 80, 80);
    doc.text(cert.wipeMethod, 80, 90);
    doc.text(cert.dateTime, 80, 100);
    doc.text(cert.operator, 80, 110);
    doc.text(cert.hash, 80, 120);
    
    // Footer
    doc.setFontSize(10);
    doc.text('This is a system-generated certificate. For verification, please use the verification tool.', 105, 180, { align: 'center' });
    
    // Save the PDF
    doc.save(`wipe_certificate_${cert.deviceSerial}.pdf`);
  };

  const handleDownload = async (format: "pdf" | "json") => {
    if (!certificate) return;
    
    setDownloading(format);
    try {
      if (format === "pdf") {
        generatePdf(certificate);
        toast({
          title: "PDF Generated",
          description: "Certificate PDF has been downloaded.",
        });
      } else {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate download for JSON
        onDownload(format);
      }
      
      toast({
        title: format === "pdf" ? "PDF Generated" : "Certificate Downloaded",
        description: `Certificate has been saved as wipe_certificate.${format}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to generate ${format.toUpperCase()} certificate.`,
        variant: "destructive",
      });
    } finally {
      setDownloading(null);
    }
  };

  if (!certificate) {
    return (
      <Card className="bg-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Shield className="w-5 h-5 text-muted-foreground" />
            Certificate Generation
          </CardTitle>
          <CardDescription>
            Compliance certificates will be available after wipe completion
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Complete a secure wipe to generate certificates</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-success">
          <CheckCircle2 className="w-5 h-5" />
          Wipe Completed Successfully
        </CardTitle>
        <CardDescription>
          Compliance certificates are ready for download
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Device:</span>
            <p className="font-mono">{certificate.deviceSerial}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Method:</span>
            <p className="font-mono">{certificate.wipeMethod}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Date/Time:</span>
            <p className="font-mono">{certificate.dateTime}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Verification Hash:</span>
            <p className="font-mono text-xs break-all">{certificate.hash}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="default"
            onClick={() => handleDownload("pdf")}
            disabled={downloading === "pdf"}
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" />
            {downloading === "pdf" ? "Generating PDF..." : "Download PDF"}
          </Button>
          <Button
            variant="outline"
            onClick={() => handleDownload("json")}
            disabled={downloading === "json"}
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" />
            {downloading === "json" ? "Generating JSON..." : "Download JSON"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}