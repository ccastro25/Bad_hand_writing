"use client";

import { MaintenanceLog } from "@/lib/types";
import { useState, useMemo } from "react";
import { Search, Calendar, DollarSign, Clock, Wrench, ChevronLeft, ChevronRight } from "lucide-react";

interface MaintenanceLogTableProps {
  logs: MaintenanceLog[];
}

export function MaintenanceLogTable({ logs }: MaintenanceLogTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [truckFilter, setTruckFilter] = useState("");
  const [mechanicFilter, setMechanicFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const uniqueTrucks = useMemo(
    () => [...new Set(logs.map((log) => log.truckNumber))].sort(),
    [logs]
  );

  const uniqueMechanics = useMemo(
    () => [...new Set(logs.map((log) => log.mechanic))].sort(),
    [logs]
  );

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.truckNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.mechanic.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.partsReplaced.some((part) =>
          part.toLowerCase().includes(searchQuery.toLowerCase())
        );

      const matchesTruck = !truckFilter || log.truckNumber === truckFilter;
      const matchesMechanic = !mechanicFilter || log.mechanic === mechanicFilter;

      const logDate = new Date(log.date);
      const matchesDateFrom = !dateFrom || logDate >= new Date(dateFrom);
      const matchesDateTo = !dateTo || logDate <= new Date(dateTo);

      return (
        matchesSearch &&
        matchesTruck &&
        matchesMechanic &&
        matchesDateFrom &&
        matchesDateTo
      );
    });
  }, [logs, searchQuery, truckFilter, mechanicFilter, dateFrom, dateTo]);

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalCost = filteredLogs.reduce((sum, log) => sum + log.cost, 0);
  const totalHours = filteredLogs.reduce((sum, log) => sum + log.laborHours, 0);

  const clearFilters = () => {
    setSearchQuery("");
    setTruckFilter("");
    setMechanicFilter("");
    setDateFrom("");
    setDateTo("");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search logs..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Truck
            </label>
            <select
              value={truckFilter}
              onChange={(e) => {
                setTruckFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="input"
            >
              <option value="">All Trucks</option>
              {uniqueTrucks.map((truck) => (
                <option key={truck} value={truck}>
                  {truck}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mechanic
            </label>
            <select
              value={mechanicFilter}
              onChange={(e) => {
                setMechanicFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="input"
            >
              <option value="">All Mechanics</option>
              {uniqueMechanics.map((mechanic) => (
                <option key={mechanic} value={mechanic}>
                  {mechanic}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button onClick={clearFilters} className="btn-secondary w-full">
              Clear Filters
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From Date
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setCurrentPage(1);
              }}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              To Date
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setCurrentPage(1);
              }}
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-primary-100 rounded-lg">
            <Wrench className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Records</p>
            <p className="text-xl font-bold">{filteredLogs.length}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-success-100 rounded-lg">
            <DollarSign className="w-5 h-5 text-success-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Cost</p>
            <p className="text-xl font-bold">${totalCost.toLocaleString()}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-warning-100 rounded-lg">
            <Clock className="w-5 h-5 text-warning-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Labor Hours</p>
            <p className="text-xl font-bold">{totalHours}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                  Date
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                  Truck
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                  Mechanic
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                  Description
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                  Parts Replaced
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">
                  Cost
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">
                  Hours
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500">
                    No maintenance logs found matching your criteria
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {log.date}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium">{log.truckNumber}</td>
                    <td className="py-3 px-4 text-gray-600">{log.mechanic}</td>
                    <td className="py-3 px-4 text-gray-600 max-w-xs truncate">
                      {log.description}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {log.partsReplaced.map((part, index) => (
                          <span
                            key={index}
                            className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
                          >
                            {part}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-medium">
                      ${log.cost.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-600">
                      {log.laborHours}h
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
            <p className="text-sm text-gray-600">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of{" "}
              {filteredLogs.length} records
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="btn-secondary p-2 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="btn-secondary p-2 disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
