import { QueryClient } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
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

/**
 * Switches workspace through the account menu, by keyboard: ArrowRight opens the organization
 * submenu, arrows move, Enter picks. (Pointer hover-intent needs real layout, which jsdom lacks.)
 */
export async function switchWorkspace(user: UserEvent, name: string) {
  await user.click(await screen.findByRole("button", { name: /Stephen Diala/ }));
  const organizations = (await screen.findAllByRole("menuitem")).find((item) => item.getAttribute("aria-haspopup") === "menu");
  if (!organizations) throw new Error("Organization submenu trigger not found");
  organizations.focus();
  await user.keyboard("{ArrowRight}");
  await screen.findByRole("menuitem", { name: new RegExp(name) });
  for (let i = 0; i < 10 && !document.activeElement?.textContent?.includes(name); i++) await user.keyboard("{ArrowDown}");
  if (!document.activeElement?.textContent?.includes(name)) throw new Error(`Couldn't reach "${name}" in the organization menu`);
  await user.keyboard("{Enter}");
}
