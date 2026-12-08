import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";

export default function WorkspaceLayout({ children }: LayoutProps<"/w">) {
  return (
    <Suspense fallback={null}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
