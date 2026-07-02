import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        glass:
          "glass-button glass-button-primitive rounded-full border border-white/30 bg-white/20 text-foreground shadow-sm hover:bg-white/30 active:scale-105 dark:border-white/15 dark:bg-white/10 dark:hover:bg-white/15",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }


// Kabeers Network Authors
// import * as React from "react";
// import { useState, useRef, useEffect } from "react";
// import { Slot } from "@radix-ui/react-slot";
// import { cva, type VariantProps } from "class-variance-authority";
// import "./button.css";
// import { cn } from "@/lib/utils";

// function getUnderlyingColor(el: HTMLElement) {
//   if (!el) return;
//   const rect = el.getBoundingClientRect();
//   const x = rect.left + rect.width / 2;
//   const y = rect.top + rect.height / 2;
//   const below = document.elementsFromPoint(x, y);
//   console.log("below", [...below].at(5));
//   if (!below.length) return;
//   return window.getComputedStyle([...below].at(4) as HTMLElement);
// }
// function brightnessFromRGB(rgb: any) {
//   const [r, g, b] = rgb.match(/\d+/g).map(Number);
//   const a = (r * 299 + g * 587 + b * 114) / 1000;
//   console.log();
//   return a;
// }

// const buttonVariants = cva(
//   "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
//   {
//     variants: {
//       variant: {
//         default: "bg-primary text-primary-foreground hover:bg-primary/90",
//         destructive:
//           "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
//         outline:
//           "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
//         secondary:
//           "bg-secondary text-secondary-foreground hover:bg-secondary/80",
//         ghost:
//           "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
//         link: "text-primary underline-offset-4 hover:underline",
//         glass:
//           // Glass effects disabled - using default button styling
//           // "glass-button active:scale-110 active:scale-x-110 hover:scale-101 hover:scale-x-105 !text-white active:shadow-[0_0_20px_5px_rgba(255,255,255,0.6)] active:bg-[radial-gradient(transparent_20%,rgba(230,230,230,1))]-bg-[radial-gradient(transparent_60%,rgba(230,230,230,0.3))] border border-green-600/70 !active:bg-green-600/70 !bg-green-800/70  duration-150 transition-all transform rounded-full",
//           // "glass-button active:scale-110 active:scale-x-110 hover:scale-101 hover:scale-x-105 text-neutral-900/80 active:shadow-[0_0_20px_5px_rgba(255,255,255,0.6)] active:bg-[radial-gradient(transparent_20%,rgba(230,230,230,1))]-bg-[radial-gradient(transparent_60%,rgba(230,230,230,0.3))] border border-neutral-300/40 active:bg-neutral-300/70 bg-neutral-300/30 -hover:bg-[radial-gradient(transparent_40%,rgba(230,230,230,0.4))] duration-150 transition-all transform rounded-full glass-button-primitive",
//           "bg-neutral-200 text-neutral-900 border border-neutral-300 hover:bg-neutral-300 dark:bg-neutral-800 dark:text-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-700",
//       },
//       size: {
//         default: "h-9 px-4 py-2 has-[>svg]:px-3",
//         sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
//         lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
//         icon: "size-9 p-2",
//         "icon-sm": "size-8",
//         "icon-lg": "size-10",
//       },
//     },
//     defaultVariants: {
//       variant: "default",
//       size: "default",
//     },
//   },
// );

// export function GlassContainerButton({
//   className,
//   variant,
//   size,
//   asChild = false,
//   isGlassDark = false, // Container button recieve dark-mode props via parent
//   ...props
// }: React.ComponentProps<"button"> &
//   VariantProps<typeof buttonVariants> & {
//     asChild?: boolean;
//     isGlassDark?: boolean;
//   }) {
//   const Comp = asChild ? Slot : "button";

//   return (
//     <Comp
//       data-slot="button"
//       id={variant === "glass" ? "glass-button-primitive" : undefined}
//       className={cn(
//         buttonVariants({ variant, size, className }),
//         // isGlassDark ? "invert-100" : "",
//       )}
//       {...props}
//     />
//   );
// }
// function Button({
//   className,
//   variant,
//   size,
//   asChild = false,
//   ...props
// }: React.ComponentProps<"button"> &
//   VariantProps<typeof buttonVariants> & {
//     asChild?: boolean;
//   }) {
//   variant = "glass";
//   const Comp = "button"; //asChild ? Slot :
//   // const [mode, setMode] = useState<"light" | "dark">("light");
//   // const ref = useRef(null);
//   // const computeMode = () => {
//   //   const color = getUnderlyingColor(ref.current);
//   //   const brightness = brightnessFromRGB(color);
//   //   setMode(brightness < 128 ? "dark" : "light");
//   //   console.log(brightness < 128 ? "dark" : "light");
//   // };
//   // useEffect(() => {
//   //   const color = getUnderlyingColor(ref.current);
//   //   const brightness = brightnessFromRGB(color);
//   //   setMode(brightness < 128 ? "dark" : "light");
//   //   window.addEventListener("scroll", computeMode);
//   //   window.addEventListener("resize", computeMode);
//   //   return () => {
//   //     window.removeEventListener("scroll", computeMode);
//   //     window.removeEventListener("resize", computeMode);
//   //   };
//   // }, []);

//   return (
//     <Comp
//       data-slot="button"
//       // ref={ref}
//       // id={variant === "glass" ? "glass-button-primitive" : undefined}
//       className={cn(
//         buttonVariants({ variant, size, className }),
//         // "mix-blend-mode difference",
//         // mode,
//         // mode === "dark" ? "invert-100" : "",
//       )}
//       {...props}
//     />
//   );
// }
// export const GlassButtonContainer = ({
//   children,
//   className,
// }: {
//   children: React.ReactNode;
//   // @ts-ignore
//   className?: string;
// }) => {
//   // const [mode, setMode] = useState<"light" | "dark">("light");
//   // const ref = useRef(null);
//   // const computeMode = () => {
//   //   const color = getUnderlyingColor(ref.current);
//   //   const brightness = brightnessFromRGB(color);
//   //   setMode(brightness < 128 ? "dark" : "light");
//   //   console.log(brightness < 128 ? "dark" : "light");
//   // };
//   // useEffect(() => {
//   //   const color = getUnderlyingColor(ref.current);
//   //   const brightness = brightnessFromRGB(color);
//   //   setMode(brightness < 128 ? "dark" : "light");
//   //   window.addEventListener("scroll", computeMode);
//   //   window.addEventListener("resize", computeMode);
//   //   return () => {
//   //     window.removeEventListener("scroll", computeMode);
//   //     window.removeEventListener("resize", computeMode);
//   //   };
//   // }, []);
//   return (
//     <div
//       // ref={ref}
//       className={cn(
//         "-glass-container flex p-1 gap-x-2 items-center justify-between hover:scale-x-105 -hover:px-2 -bg-[radial-gradient(transparent_60%,rgba(230,230,230,0.3))] border border-white/10 bg-transparent bg-[radial-gradient(transparent_50%,rgba(230,230,230,0.1))] -hover:bg-[radial-gradient(transparent_50%,rgba(230,230,230,0.2))] duration-300 transition-all transform rounded-xl hover:rounded-full -glass-button-primitive",
//         className,
//         // mode,
//         // mode === "dark" ? "*:invert-100" : "",
//       )}
//     >
//       {React.Children.map(children, (child: React.ReactNode) => {
//         if (React.isValidElement(child)) {
//           // @ts-ignore
//           return React.cloneElement(child, { isGlassDark: true });
//         }
//         return child;
//       })}
//     </div>
//   );
// };
// export { Button, buttonVariants };


