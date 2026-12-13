"use client";

import React from "react";
import { Bell, CheckCircle2, Zap } from "lucide-react";

interface DeliveryAvailabilityProps {
  isAvailable: boolean;
  trainNumber: string;
  trainName?: string;
  onOpenAlertModal: () => void;
  className?: string;
}

export default function DeliveryAvailability({
  isAvailable,
  trainNumber,
  trainName,
  onOpenAlertModal,
  className = "",
}: DeliveryAvailabilityProps) {
  if (isAvailable) {
    return (
      <div
        className={`bg-gradient-to-r from-[#eefbf3] via-white to-[#f4fbf7] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 border border-emerald-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#16a34a] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
              RailQuick seat delivery is live on Train #{trainNumber}
            </p>
            <p className="text-[11px] sm:text-xs text-slate-600 font-medium truncate">
              Chilled water, chargers, medicines &amp; hot snacks handed at your berth at MRP.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenAlertModal}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white border border-emerald-700/60 border-b-[3px] border-b-[#0f5b2c] font-black text-xs shrink-0 active:translate-y-[1px] cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 fill-white" />
          <span>Order Essentials</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpenAlertModal}
      className={`w-full group text-left bg-white hover:bg-[#f6fcf8] rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 border border-emerald-200/85 hover:border-emerald-300 shadow-2xs transition-all flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-[#16a34a] flex items-center justify-center shrink-0">
          <Bell className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
            Order seat delivery on Train #{trainNumber}{trainName ? ` (${trainName})` : ""}
          </p>
          <p className="text-[11px] text-slate-500 font-medium truncate">
            Chilled water, chargers, medicines &amp; wipes handed at your coach door — tap to request for your trip.
          </p>
        </div>
      </div>

      <span className="inline-flex items-center gap-1.5 h-9 px-3.5 sm:px-4 rounded-xl bg-emerald-600 text-white border border-emerald-700/60 border-b-[3px] border-b-[#0f5b2c] font-black text-[11px] sm:text-xs shrink-0 shadow-2xs group-hover:bg-emerald-700 transition-colors">
        <Zap className="w-3.5 h-3.5 fill-white" />
        <span>Order Essentials</span>
      </span>
    </button>
  );
}
