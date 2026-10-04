import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium cursor-pointer transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98]",
        default: "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98]",
        secondary: "border border-border bg-card text-foreground hover:bg-accent shadow-soft",
        outline: "border border-border bg-card text-foreground hover:bg-accent shadow-soft",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        link: "rounded-sm text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4",
        sm: "h-8 px-3 text-xs",
        lg: "h-11 px-6 text-[15px]",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Icon shown in a square tile at the trailing edge, e.g. the "Explore hackathons ↗" CTA. */
  trailingIcon?: React.ReactNode;
}

function IconTile({ children, large }: { children: React.ReactNode; large: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[10px] bg-primary-foreground text-primary",
        large ? "-mr-3 size-8" : "-mr-2.5 size-7",
      )}
    >
      {children}
    </span>
  );
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, trailingIcon, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const classes = cn(buttonVariants({ variant, size, className }));
    const tile = trailingIcon ? <IconTile large={size === "lg"}>{trailingIcon}</IconTile> : null;

    if (asChild && tile && React.isValidElement<{ children?: React.ReactNode }>(children)) {
      return (
        <Comp className={classes} ref={ref} {...props}>
          {React.cloneElement(
            children,
            undefined,
            <>
              {children.props.children}
              {tile}
            </>,
          )}
        </Comp>
      );
    }

    if (asChild) {
      return (
        <Comp className={classes} ref={ref} {...props}>
          {children}
        </Comp>
      );
    }

    return (
      <Comp className={classes} ref={ref} {...props}>
        {children}
        {tile}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
