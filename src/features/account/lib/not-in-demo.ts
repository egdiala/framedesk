import { toast } from "sonner";

/** Menu entries that exist in the real product but have no backend in this demo. */
export function notInDemo(feature: string) {
  toast(`${feature} isn't part of this demo`);
}
