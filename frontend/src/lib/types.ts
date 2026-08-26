export type TruckStatus = "operational" | "down";

export interface Truck {
  id: string;
  number: string;
  status: TruckStatus;
  assignedDriver: string | null;
  lastMaintenance: string | null;
  mileage: number;
}

export interface MaintenanceLog {
  id: string;
  truckId: string;
  truckNumber: string;
  date: string;
  mechanic: string;
  description: string;
  partsReplaced: string[];
  cost: number;
  laborHours: number;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  assignedTruckId: string | null;
}
