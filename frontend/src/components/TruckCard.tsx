"use client";

import { Truck } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { Truck as TruckIcon, User, Calendar, Gauge } from "lucide-react";
import clsx from "clsx";

interface TruckCardProps {
  truck: Truck;
  onClaim?: (truckId: string) => void;
  onRelease?: (truckId: string) => void;
  onToggleStatus?: (truckId: string) => void;
  currentDriverName?: string;
  showActions?: boolean;
}

export function TruckCard({
  truck,
  onClaim,
  onRelease,
  onToggleStatus,
  currentDriverName,
  showActions = true,
}: TruckCardProps) {
  const isAssignedToCurrentDriver = truck.assignedDriver === currentDriverName;
  const canClaim = !truck.assignedDriver && truck.status === "operational";

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className={clsx(
              "p-2 rounded-lg",
              truck.status === "operational"
                ? "bg-primary-100 text-primary-600"
                : "bg-gray-100 text-gray-500"
            )}
          >
            <TruckIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">{truck.number}</h3>
            <StatusBadge status={truck.status} size="sm" />
          </div>
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4" />
          <span>
            {truck.assignedDriver || (
              <span className="text-gray-400 italic">Available</span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          <span>Last service: {truck.lastMaintenance || "N/A"}</span>
        </div>
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4" />
          <span>{truck.mileage.toLocaleString()} miles</span>
        </div>
      </div>

      {showActions && (
        <div className="flex gap-2">
          {isAssignedToCurrentDriver ? (
            <>
              <button
                onClick={() => onRelease?.(truck.id)}
                className="btn-secondary flex-1 text-sm py-2"
              >
                Release
              </button>
              <button
                onClick={() => onToggleStatus?.(truck.id)}
                className={clsx(
                  "flex-1 text-sm py-2",
                  truck.status === "operational" ? "btn-danger" : "btn-success"
                )}
              >
                Mark {truck.status === "operational" ? "Down" : "Operational"}
              </button>
            </>
          ) : canClaim ? (
            <button
              onClick={() => onClaim?.(truck.id)}
              className="btn-primary flex-1 text-sm py-2"
            >
              Claim Truck
            </button>
          ) : (
            <button disabled className="btn-secondary flex-1 text-sm py-2 opacity-50">
              {truck.status === "down" ? "Under Maintenance" : "In Use"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
