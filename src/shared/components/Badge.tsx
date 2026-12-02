import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  PackageCheck,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info" | "indigo" | "teal" | "amber";

interface BadgeProps {
  tone?: BadgeTone;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const TONE_MAP: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-red-50 text-red-800 border-red-200",
  info: "bg-sky-50 text-sky-800 border-sky-200",
  indigo: "bg-indigo-50 text-indigo-800 border-indigo-200",
  teal: "bg-teal-50 text-teal-800 border-teal-200",
  amber: "bg-orange-50 text-orange-800 border-orange-200",
};

export const Badge: React.FC<BadgeProps> = ({ tone = "neutral", icon, children, className = "" }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${TONE_MAP[tone]} ${className}`}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

export function getStatusVisual(status: string): { tone: BadgeTone; icon: React.ReactNode } {
  switch (status) {
    case "completed":
    case "delivered":
    case "report_ready":
      return { tone: "success", icon: <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> };
    case "confirmed":
    case "accepted":
    case "matched":
    case "sample_assigned":
      return { tone: "info", icon: <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" /> };
    case "in_progress":
    case "packed":
    case "sample_collected":
    case "ready_for_pickup":
      return { tone: "indigo", icon: <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" /> };
    case "out_for_delivery":
    case "dispatching":
      return { tone: "amber", icon: <Truck className="w-3.5 h-3.5" aria-hidden="true" /> };
    case "cancelled":
    case "critical":
      return { tone: "danger", icon: <XCircle className="w-3.5 h-3.5" aria-hidden="true" /> };
    case "high":
      return { tone: "warning", icon: <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" /> };
    case "requested":
    case "ordered":
    case "placed":
    case "queued":
      return { tone: "warning", icon: <Clock className="w-3.5 h-3.5" aria-hidden="true" /> };
    default:
      return { tone: "neutral", icon: <Info className="w-3.5 h-3.5" aria-hidden="true" /> };
  }
}
