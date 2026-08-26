"use client";

import { useState } from "react";
import { Truck } from "@/lib/types";
import { generateTrucks, generateMaintenanceLogs } from "@/lib/mock-data";
import { TruckTable } from "@/components/TruckTable";
import { MaintenanceLogTable } from "@/components/MaintenanceLogTable";
import {
  Truck as TruckIcon,
  LayoutDashboard,
  Wrench,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Users,
} from "lucide-react";
import clsx from "clsx";

type TabType = "overview" | "trucks" | "maintenance";

export default function AdminDashboard() {
  const [trucks, setTrucks] = useState<Truck[]>(() => generateTrucks());
  const [maintenanceLogs] = useState(() => generateMaintenanceLogs());
  const [activeTab, setActiveTab] = useState<TabType>("overview");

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

  const stats = {
    totalTrucks: trucks.length,
    operational: trucks.filter((t) => t.status === "operational").length,
    down: trucks.filter((t) => t.status === "down").length,
    assigned: trucks.filter((t) => t.assignedDriver).length,
    available: trucks.filter((t) => !t.assignedDriver && t.status === "operational").length,
  };

  const tabs = [
    { id: "overview" as TabType, label: "Overview", icon: LayoutDashboard },
    { id: "trucks" as TabType, label: "Fleet Status", icon: TruckIcon },
    { id: "maintenance" as TabType, label: "Maintenance Archive", icon: Wrench },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-gray-900 text-white p-4 hidden lg:block">
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="p-2 bg-primary-600 rounded-lg">
            <TruckIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg">Fleet Tracker</h1>
            <p className="text-xs text-gray-400">Admin Dashboard</p>
          </div>
        </div>

        <nav className="space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors",
                activeTab === tab.id
                  ? "bg-primary-600 text-white"
                  : "text-gray-300 hover:bg-gray-800"
              )}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-gray-800 rounded-lg p-4">
            <p className="text-sm text-gray-400 mb-1">Fleet Health</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-success-500 rounded-full"
                  style={{
                    width: `${(stats.operational / stats.totalTrucks) * 100}%`,
                  }}
                />
              </div>
              <span className="text-sm font-medium">
                {Math.round((stats.operational / stats.totalTrucks) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-50 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-600 rounded-lg">
            <TruckIcon className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-lg">Fleet Tracker Admin</h1>
        </div>
      </header>

      {/* Mobile Tabs */}
      <div className="lg:hidden sticky top-14 z-40 bg-white border-b border-gray-200 px-4 overflow-x-auto">
        <div className="flex gap-1 -mb-px">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors",
                activeTab === tab.id
                  ? "border-primary-600 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="lg:ml-64 p-4 lg:p-8">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                Dashboard Overview
              </h2>
              <p className="text-gray-500">
                Monitor your fleet status and performance metrics
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <TruckIcon className="w-5 h-5 text-primary-600" />
                  </div>
                </div>
                <p className="text-sm text-gray-500">Total Trucks</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalTrucks}
                </p>
              </div>

              <div className="card p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-success-100 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-success-600" />
                  </div>
                </div>
                <p className="text-sm text-gray-500">Operational</p>
                <p className="text-3xl font-bold text-success-600">
                  {stats.operational}
                </p>
              </div>

              <div className="card p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-danger-100 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-danger-600" />
                  </div>
                </div>
                <p className="text-sm text-gray-500">Down</p>
                <p className="text-3xl font-bold text-danger-600">{stats.down}</p>
              </div>

              <div className="card p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-warning-100 rounded-lg">
                    <Users className="w-5 h-5 text-warning-600" />
                  </div>
                </div>
                <p className="text-sm text-gray-500">Assigned</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.assigned}
                </p>
              </div>
            </div>

            {/* Quick Stats Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary-600" />
                  Fleet Status Breakdown
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Operational</span>
                      <span className="font-medium">{stats.operational} trucks</span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-success-500 rounded-full transition-all"
                        style={{
                          width: `${(stats.operational / stats.totalTrucks) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Under Maintenance</span>
                      <span className="font-medium">{stats.down} trucks</span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-danger-500 rounded-full transition-all"
                        style={{
                          width: `${(stats.down / stats.totalTrucks) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Available</span>
                      <span className="font-medium">{stats.available} trucks</span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full transition-all"
                        style={{
                          width: `${(stats.available / stats.totalTrucks) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-warning-600" />
                  Trucks Requiring Attention
                </h3>
                <div className="space-y-3">
                  {trucks
                    .filter((t) => t.status === "down")
                    .slice(0, 5)
                    .map((truck) => (
                      <div
                        key={truck.id}
                        className="flex items-center justify-between p-3 bg-danger-50 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {truck.number}
                          </p>
                          <p className="text-sm text-gray-500">
                            Last service: {truck.lastMaintenance || "N/A"}
                          </p>
                        </div>
                        <span className="px-2 py-1 bg-danger-100 text-danger-600 text-xs font-medium rounded">
                          Down
                        </span>
                      </div>
                    ))}
                  {trucks.filter((t) => t.status === "down").length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 mx-auto mb-2 text-success-500" />
                      <p>All trucks are operational!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "trucks" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                Fleet Status
              </h2>
              <p className="text-gray-500">
                View and manage all {stats.totalTrucks} trucks in your fleet
              </p>
            </div>

            <div className="card overflow-hidden">
              <TruckTable trucks={trucks} onToggleStatus={handleToggleStatus} />
            </div>
          </div>
        )}

        {activeTab === "maintenance" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                Maintenance Archive
              </h2>
              <p className="text-gray-500">
                Search and filter through past maintenance records
              </p>
            </div>

            <MaintenanceLogTable logs={maintenanceLogs} />
          </div>
        )}
      </main>
    </div>
  );
}
