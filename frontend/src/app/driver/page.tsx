"use client";

import { useState, useMemo } from "react";
import { Truck } from "@/lib/types";
import { generateTrucks } from "@/lib/mock-data";
import { TruckCard } from "@/components/TruckCard";
import { Search, Filter, Truck as TruckIcon, Menu, X } from "lucide-react";
import clsx from "clsx";

type FilterType = "all" | "available" | "my-truck";

export default function DriverView() {
  const [trucks, setTrucks] = useState<Truck[]>(() => generateTrucks());
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [showFilters, setShowFilters] = useState(false);
  
  const currentDriverName = "John Smith";

  const filteredTrucks = useMemo(() => {
    return trucks.filter((truck) => {
      const matchesSearch =
        truck.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        truck.assignedDriver?.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      switch (filter) {
        case "available":
          return !truck.assignedDriver && truck.status === "operational";
        case "my-truck":
          return truck.assignedDriver === currentDriverName;
        default:
          return true;
      }
    });
  }, [trucks, searchQuery, filter]);

  const handleClaim = (truckId: string) => {
    setTrucks((prev) =>
      prev.map((truck) =>
        truck.id === truckId
          ? { ...truck, assignedDriver: currentDriverName }
          : truck
      )
    );
  };

  const handleRelease = (truckId: string) => {
    setTrucks((prev) =>
      prev.map((truck) =>
        truck.id === truckId ? { ...truck, assignedDriver: null } : truck
      )
    );
  };

  const handleToggleStatus = (truckId: string) => {
    setTrucks((prev) =>
      prev.map((truck) =>
        truck.id === truckId
          ? {
              ...truck,
              status: truck.status === "operational" ? "down" : "operational",
            }
          : truck
      )
    );
  };

  const myTruck = trucks.find((t) => t.assignedDriver === currentDriverName);
  const availableCount = trucks.filter(
    (t) => !t.assignedDriver && t.status === "operational"
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TruckIcon className="w-6 h-6 text-primary-600" />
            <h1 className="text-lg font-bold text-gray-900">Fleet Tracker</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Hi, {currentDriverName.split(" ")[0]}</span>
          </div>
        </div>
      </header>

      {/* Quick Stats */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="card p-4">
            <p className="text-sm text-gray-500">Available Trucks</p>
            <p className="text-2xl font-bold text-primary-600">{availableCount}</p>
          </div>
          <div className="card p-4">
            <p className="text-sm text-gray-500">My Truck</p>
            <p className="text-2xl font-bold text-gray-900">
              {myTruck?.number || "None"}
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="px-4 pb-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search trucks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={clsx(
              "btn p-2.5",
              showFilters ? "bg-primary-100 text-primary-600" : "bg-gray-100 text-gray-600"
            )}
          >
            {showFilters ? <X className="w-5 h-5" /> : <Filter className="w-5 h-5" />}
          </button>
        </div>

        {showFilters && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            {(
              [
                { value: "all", label: "All Trucks" },
                { value: "available", label: "Available" },
                { value: "my-truck", label: "My Truck" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={clsx(
                  "btn text-sm whitespace-nowrap",
                  filter === option.value
                    ? "bg-primary-600 text-white"
                    : "bg-gray-100 text-gray-700"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* My Truck (if assigned) - Sticky section */}
      {myTruck && filter !== "available" && (
        <div className="px-4 pb-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            My Current Truck
          </h2>
          <TruckCard
            truck={myTruck}
            onRelease={handleRelease}
            onToggleStatus={handleToggleStatus}
            currentDriverName={currentDriverName}
          />
        </div>
      )}

      {/* Truck List */}
      <div className="px-4 pb-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
          {filter === "available"
            ? "Available Trucks"
            : filter === "my-truck"
            ? "Assigned Truck"
            : "All Trucks"}{" "}
          ({filteredTrucks.length})
        </h2>
        <div className="space-y-3">
          {filteredTrucks.length === 0 ? (
            <div className="card p-8 text-center text-gray-500">
              <TruckIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No trucks found matching your criteria</p>
            </div>
          ) : (
            filteredTrucks
              .filter((t) => t.id !== myTruck?.id || filter !== "all")
              .map((truck) => (
                <TruckCard
                  key={truck.id}
                  truck={truck}
                  onClaim={handleClaim}
                  onRelease={handleRelease}
                  onToggleStatus={handleToggleStatus}
                  currentDriverName={currentDriverName}
                />
              ))
          )}
        </div>
      </div>
    </div>
  );
}
