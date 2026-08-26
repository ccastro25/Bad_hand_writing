"use client";

import { TruckStatus } from "@/lib/types";
import clsx from "clsx";

interface StatusBadgeProps {
  status: TruckStatus;
  size?: "sm" | "md" | "lg";
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center font-medium rounded-full",
        {
          "px-2 py-0.5 text-xs": size === "sm",
          "px-2.5 py-1 text-sm": size === "md",
          "px-3 py-1.5 text-base": size === "lg",
        },
        status === "operational"
          ? "bg-success-100 text-success-600"
          : "bg-danger-100 text-danger-600"
      )}
    >
      <span
        className={clsx(
          "w-1.5 h-1.5 rounded-full mr-1.5",
          status === "operational" ? "bg-success-500" : "bg-danger-500"
        )}
      />
      {status === "operational" ? "Operational" : "Down"}
    </span>
  );
}
