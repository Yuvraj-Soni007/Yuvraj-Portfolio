import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#21D4FD] disabled:pointer-events-none disabled:opacity-50 select-none active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-[#F5F5FF] text-[#050509] hover:bg-white shadow-sm",
        destructive:
          "bg-red-500 text-white shadow-sm hover:bg-red-600",
        outline:
          "border border-[#1E1E38] bg-[#0B0B18]/60 text-[#E2E2F5] hover:bg-[#13132B] hover:text-[#F5F5FF] hover:border-[#268BFF]/50",
        secondary:
          "bg-[#0B0B18] text-[#F5F5FF] hover:bg-[#14142A] border border-[#1E1E38]",
        ghost: "text-[#A1A1B5] hover:bg-[#0B0B18] hover:text-[#F5F5FF]",
        link: "text-[#8B5CF6] underline-offset-4 hover:underline hover:text-[#21D4FD] normal-case tracking-normal",
        premium:
          "bg-gradient-to-r from-[#7C3AED] via-[#8B5CF6] to-[#6366F1] text-[#F5F5FF] shadow-[0_4px_18px_rgba(139,92,246,0.28)] hover:shadow-[0_10px_28px_rgba(38,139,255,0.28)] hover:scale-[1.02] transition-all duration-300 border border-[#8B5CF6]/40 hover:border-[#21D4FD]/45",
      },
      size: {
        default: "h-10 px-5 py-2.5",
        sm: "h-8 rounded-md px-3 text-[10px]",
        lg: "h-12 rounded-lg px-8 text-sm",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
