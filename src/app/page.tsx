import { redirect } from "next/navigation";
import { HARBOR } from "@/mocks/db";

export default function Home() {
  redirect(`/w/${HARBOR}`);
}
