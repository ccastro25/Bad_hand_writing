"use client";

import { Truck } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { ChevronUp, ChevronDown } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

interface TruckTableProps {
  trucks: Truck[];
  onToggleStatus: (truckId: string) => void;
}

type SortKey = "number" | "status" | "assignedDriver" | "mileage" | "lastMaintenance";
type SortDirection = "asc" | "desc";

export function TruckTable({ trucks, onToggleStatus }: TruckTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("number");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  const sortedTrucks = [...trucks].sort((a, b) => {
    let comparison = 0;
    switch (sortKey) {
      case "number":
        comparison = a.number.localeCompare(b.number);
        break;
      case "status":
        comparison = a.status.localeCompare(b.status);
        break;
      case "assignedDriver":
        comparison = (a.assignedDriver || "").localeCompare(b.assignedDriver || "");
        break;
      case "mileage":
        comparison = a.mileage - b.mileage;
        break;
      case "lastMaintenance":
        comparison = (a.lastMaintenance || "").localeCompare(b.lastMaintenance || "");
        break;
    }
    return sortDirection === "asc" ? comparison : -comparison;
  });

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) {
      return <ChevronUp className="w-4 h-4 text-gray-300" />;
    }
    return sortDirection === "asc" ? (
      <ChevronUp className="w-4 h-4 text-primary-600" />
    ) : (
      <ChevronDown className="w-4 h-4 text-primary-600" />
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            {[
              { key: "number" as SortKey, label: "Truck #" },
              { key: "status" as SortKey, label: "Status" },
              { key: "assignedDriver" as SortKey, label: "Assigned Driver" },
              { key: "mileage" as SortKey, label: "Mileage" },
              { key: "lastMaintenance" as SortKey, label: "Last Service" },
            ].map(({ key, label }) => (
              <th
                key={key}
                onClick={() => handleSort(key)}
                className="text-left py-3 px-4 text-sm font-semibold text-gray-600 cursor-pointer hover:bg-gray-50 select-none"
              >
                <div className="flex items-center gap-1">
                  {label}
                  <SortIcon column={key} />
                </div>
              </th>
            ))}
            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {sortedTrucks.map((truck) => (
            <tr
              key={truck.id}
              className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <td className="py-3 px-4 font-medium">{truck.number}</td>
              <td className="py-3 px-4">
                <StatusBadge status={truck.status} size="sm" />
              </td>
              <td className="py-3 px-4 text-gray-600">
                {truck.assignedDriver || (
                  <span className="text-gray-400 italic">Unassigned</span>
                )}
              </td>
              <td className="py-3 px-4 text-gray-600">
                {truck.mileage.toLocaleString()} mi
              </td>
              <td className="py-3 px-4 text-gray-600">
                {truck.lastMaintenance || "N/A"}
              </td>
              <td className="py-3 px-4">
                <button
                  onClick={() => onToggleStatus(truck.id)}
                  className={clsx(
                    "text-sm px-3 py-1 rounded-md font-medium transition-colors",
                    truck.status === "operational"
                      ? "bg-danger-50 text-danger-600 hover:bg-danger-100"
                      : "bg-success-50 text-success-600 hover:bg-success-100"
                  )}
                >
                  Mark {truck.status === "operational" ? "Down" : "Operational"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
