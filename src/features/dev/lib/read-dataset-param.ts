import { type Dataset, DATASETS } from "@/mocks/datasets";

/** The fixture set named by `?data=`, or the demo data. */
export function readDatasetParam(): Dataset {
  const raw = new URLSearchParams(window.location.search).get("data");
  return DATASETS.find((d) => d === raw) ?? "demo";
}
