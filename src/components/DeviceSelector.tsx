import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HardDrive, Smartphone, Database } from "lucide-react";

export interface Device {
  id: string;
  name: string;
  type: "disk" | "phone" | "database";
  serialNumber: string;
  capacity: string;
}

const devices: Device[] = [
  {
    id: "disk1",
    name: "Internal SSD Drive (C:)",
    type: "disk",
    serialNumber: "SSD-2024-A7X9",
    capacity: "512 GB"
  },
  {
    id: "disk2", 
    name: "External HDD (E:)",
    type: "disk",
    serialNumber: "HDD-2024-B3K1",
    capacity: "2 TB"
  },
  {
    id: "phone1",
    name: "Mobile Device Storage",
    type: "phone",
    serialNumber: "MOB-2024-C9M5",
    capacity: "128 GB"
  },
  {
    id: "db1",
    name: "Database Server Storage",
    type: "database", 
    serialNumber: "SRV-2024-D2P8",
    capacity: "10 TB"
  }
];

interface DeviceSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
}

export function DeviceSelector({ value, onValueChange, disabled }: DeviceSelectorProps) {
  const getDeviceIcon = (type: Device["type"]) => {
    switch (type) {
      case "disk":
        return <HardDrive className="w-4 h-4" />;
      case "phone":
        return <Smartphone className="w-4 h-4" />;
      case "database":
        return <Database className="w-4 h-4" />;
      default:
        return <HardDrive className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">Target Device</label>
      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger className="bg-input border-border text-foreground hover:border-primary transition-colors">
          <SelectValue placeholder="Select a device to wipe..." />
        </SelectTrigger>
        <SelectContent className="bg-card border-border shadow-card">
          {devices.map((device) => (
            <SelectItem 
              key={device.id} 
              value={device.id}
              className="hover:bg-muted focus:bg-muted"
            >
              <div className="flex items-center gap-3">
                {getDeviceIcon(device.type)}
                <div className="flex flex-col items-start">
                  <span className="font-medium">{device.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {device.serialNumber} • {device.capacity}
                  </span>
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export { devices };