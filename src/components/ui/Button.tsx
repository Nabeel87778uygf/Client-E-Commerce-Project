import React from "react";

interface ButtonProps {
  children: React.ReactNode;
  variant?: "dark" | "light" | "outline" | "green";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

const variantStyles = {
  dark: "bg-stone-950 text-white hover:bg-emerald-900 active:scale-[0.97]",
  light: "bg-white text-stone-950 hover:bg-stone-100 active:scale-[0.97]",
  outline:
    "border border-stone-300 text-stone-900 hover:border-stone-950 active:scale-[0.97]",
  green: "bg-emerald-800 text-white hover:bg-emerald-900 active:scale-[0.97]",
};

export default function Button({
  children,
  variant = "dark",
  className = "",
  onClick,
  type = "button",
  disabled = false,
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-all duration-200 ${variantStyles[variant]} ${disabled ? "cursor-not-allowed opacity-50" : ""} ${className}`}
    >
      {children}
    </button>
  );
}
