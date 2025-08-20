import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
// import { configureTailwind } from "@/styles/tw-config";

export function cn(...inputs: ClassValue[]) {
  // configureTailwind.plugins[0](...inputs)
  return twMerge(clsx(...inputs));
}
