import React from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "teal" | "indigo" | "amber";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-slate-900 text-white hover:bg-slate-800 border border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 dark:border-slate-100",
  secondary: "bg-white text-slate-800 hover:bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 dark:border-slate-700",
  ghost: "bg-transparent text-slate-700 hover:bg-slate-100 border border-transparent dark:text-slate-200 dark:hover:bg-slate-800",
  danger: "bg-red-600 text-white hover:bg-red-700 border border-red-600 dark:bg-red-700 dark:hover:bg-red-600 dark:border-red-700",
  teal: "bg-teal-700 text-white hover:bg-teal-800 border border-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500 dark:border-teal-600",
  indigo: "bg-indigo-700 text-white hover:bg-indigo-800 border border-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 dark:border-indigo-600",
  amber: "bg-amber-600 text-white hover:bg-amber-700 border border-amber-600 dark:bg-amber-600 dark:hover:bg-amber-500 dark:border-amber-600",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs min-h-[36px]",
  md: "px-4 py-2 text-sm min-h-[42px]",
  lg: "px-5 py-2.5 text-sm min-h-[46px]",
};

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  icon,
  children,
  className = "",
  type = "button",
  ...rest
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-300 dark:focus-visible:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      {children}
    </button>
  );
};
