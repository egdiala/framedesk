import { QueryClient } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppShell } from "@/components/app-shell";
import { ContentScreen } from "@/features/content/components/content-screen";
import { ClientProviders } from "@/providers/app-providers";
import { navigate } from "./navigation-mock";

/** Renders the real screen (shell + content) against the MSW node server, at the given URL. */
export function renderApp(url: string) {
  navigate(url);
  // Fresh cache per test, no query retries: a failure should surface, not be papered over.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 30_000 }, mutations: { retry: 0 } },
  });
  const user = userEvent.setup();
  const utils = render(
    <ClientProviders client={client}>
      <AppShell>
        <ContentScreen />
      </AppShell>
    </ClientProviders>,
  );
  return { ...utils, user, client };
}
