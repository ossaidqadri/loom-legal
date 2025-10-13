import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

const VisuallyHidden = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "span";
  return <Comp ref={ref} className="sr-only" {...props} />;
});

VisuallyHidden.displayName = "VisuallyHidden";

export { VisuallyHidden };
