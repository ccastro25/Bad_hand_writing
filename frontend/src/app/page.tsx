import Link from "next/link";
import { Truck, Users, Settings, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-50">
      <div className="max-w-6xl mx-auto px-4 py-12 lg:py-24">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-4 bg-primary-600 rounded-2xl mb-6">
            <Truck className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Fleet Tracker
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Manage your truck fleet with ease. Track vehicle status, assign drivers,
            and maintain comprehensive maintenance records.
          </p>
        </div>

        {/* Portal Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Driver Portal */}
          <Link
            href="/driver"
            className="group card p-8 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="p-3 bg-primary-100 rounded-xl group-hover:bg-primary-200 transition-colors">
                <Users className="w-8 h-8 text-primary-600" />
              </div>
              <ArrowRight className="w-6 h-6 text-gray-300 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Driver Portal
            </h2>
            <p className="text-gray-600 mb-4">
              Mobile-friendly interface for drivers to view available trucks,
              claim vehicles, and update truck status.
            </p>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-success-500 rounded-full" />
                View available trucks
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-success-500 rounded-full" />
                Claim and release vehicles
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-success-500 rounded-full" />
                Toggle operational status
              </li>
            </ul>
          </Link>

          {/* Admin Portal */}
          <Link
            href="/admin"
            className="group card p-8 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="p-3 bg-gray-100 rounded-xl group-hover:bg-gray-200 transition-colors">
                <Settings className="w-8 h-8 text-gray-600" />
              </div>
              <ArrowRight className="w-6 h-6 text-gray-300 group-hover:text-gray-600 group-hover:translate-x-1 transition-all" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Admin Dashboard
            </h2>
            <p className="text-gray-600 mb-4">
              Comprehensive dashboard for fleet managers to monitor all trucks,
              drivers, and maintenance history.
            </p>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary-500 rounded-full" />
                Fleet overview and statistics
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary-500 rounded-full" />
                View all 30 trucks in detail
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary-500 rounded-full" />
                Search maintenance archives
              </li>
            </ul>
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center mt-16">
          <p className="text-sm text-gray-400">
            Fleet Tracker - Truck Fleet Management System
          </p>
        </div>
      </div>
    </div>
  );
}
