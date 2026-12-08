import { Suspense } from "react";
import { ContentScreen } from "@/features/content/components/content-screen";

// The data lives in the browser (the mock backend), so the screen is a client component.
// Suspense is required around useSearchParams in App Router builds.
export default function WorkspacePage() {
  return (
    <Suspense fallback={null}>
      <ContentScreen />
    </Suspense>
  );
}
