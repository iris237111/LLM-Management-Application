import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md" | "lg";
  variant?: "solid" | "outline"|"secondary"|"default";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, size = "md", variant = "solid", ...props }, ref) => {
    const sizeClass =
      size === "sm"
        ? "px-2 py-1 text-sm"
        : size === "lg"
        ? "px-5 py-3 text-lg"
        : "px-4 py-2 text-base";

    const variantClass =
      variant === "outline"
        ? "bg-transparent border border-white text-white"
        : "bg-purple-700 text-white hover:bg-purple-800";

    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-2xl font-semibold shadow-md transition disabled:opacity-50",
          sizeClass,
          variantClass,
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
