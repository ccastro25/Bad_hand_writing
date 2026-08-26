import { Truck, MaintenanceLog, Driver } from "./types";

const driverNames = [
  "John Smith", "Maria Garcia", "Robert Johnson", "Sarah Williams", 
  "Michael Brown", "Lisa Davis", "David Miller", "Jennifer Wilson",
  "James Moore", "Patricia Taylor", "Christopher Anderson", "Barbara Thomas",
  "Matthew Jackson", "Elizabeth White", "Daniel Harris", "Susan Martin"
];

const mechanicNames = [
  "Mike Thompson", "Carlos Rodriguez", "Steve Baker", "Tom Mitchell",
  "Kevin Hall", "Brian Clark"
];

const maintenanceDescriptions = [
  "Oil change and filter replacement",
  "Brake pad replacement",
  "Tire rotation and alignment",
  "Engine diagnostics and tune-up",
  "Transmission fluid flush",
  "Air filter replacement",
  "Battery replacement",
  "Coolant system flush",
  "Spark plug replacement",
  "Suspension inspection and repair",
  "Fuel injector cleaning",
  "Exhaust system repair",
  "AC system service",
  "Power steering fluid flush",
  "Windshield wiper replacement"
];

const partsOptions = [
  ["Oil filter", "Engine oil 10W-40"],
  ["Brake pads", "Brake rotors"],
  ["Tires", "Wheel alignment kit"],
  ["Spark plugs", "Ignition coils"],
  ["Transmission fluid", "Filter"],
  ["Air filter"],
  ["Battery", "Battery cables"],
  ["Coolant", "Thermostat"],
  ["Spark plugs"],
  ["Shocks", "Struts", "Control arms"],
  ["Fuel injector cleaner"],
  ["Exhaust pipe", "Muffler"],
  ["Refrigerant", "AC compressor"],
  ["Power steering fluid"],
  ["Wiper blades"]
];

export function generateTrucks(): Truck[] {
  const trucks: Truck[] = [];
  for (let i = 1; i <= 30; i++) {
    const isDown = Math.random() < 0.15;
    const hasDriver = !isDown && Math.random() < 0.6;
    trucks.push({
      id: `truck-${i}`,
      number: `TRK-${String(i).padStart(3, "0")}`,
      status: isDown ? "down" : "operational",
      assignedDriver: hasDriver ? driverNames[Math.floor(Math.random() * driverNames.length)] : null,
      lastMaintenance: getRandomPastDate(90),
      mileage: Math.floor(50000 + Math.random() * 150000),
    });
  }
  return trucks;
}

export function generateMaintenanceLogs(): MaintenanceLog[] {
  const logs: MaintenanceLog[] = [];
  let logId = 1;
  
  for (let i = 1; i <= 30; i++) {
    const logsCount = Math.floor(2 + Math.random() * 8);
    for (let j = 0; j < logsCount; j++) {
      const descIndex = Math.floor(Math.random() * maintenanceDescriptions.length);
      logs.push({
        id: `log-${logId++}`,
        truckId: `truck-${i}`,
        truckNumber: `TRK-${String(i).padStart(3, "0")}`,
        date: getRandomPastDate(365),
        mechanic: mechanicNames[Math.floor(Math.random() * mechanicNames.length)],
        description: maintenanceDescriptions[descIndex],
        partsReplaced: partsOptions[descIndex] || [],
        cost: Math.floor(100 + Math.random() * 900),
        laborHours: Math.floor(1 + Math.random() * 6),
      });
    }
  }
  
  return logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function generateDrivers(): Driver[] {
  return driverNames.map((name, index) => ({
    id: `driver-${index + 1}`,
    name,
    phone: `555-${String(Math.floor(1000 + Math.random() * 9000))}`,
    assignedTruckId: null,
  }));
}

function getRandomPastDate(maxDaysAgo: number): string {
  const today = new Date();
  const daysAgo = Math.floor(Math.random() * maxDaysAgo);
  const date = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  return date.toISOString().split("T")[0];
}
