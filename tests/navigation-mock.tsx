import { type AnchorHTMLAttributes, useMemo, useSyncExternalStore } from "react";

/** In-memory stand-in for the App Router: tests drive the URL, components re-render from it. */
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const href = () => window.location.pathname + window.location.search;

export function navigate(to: string) {
  window.history.replaceState(null, "", new URL(to, window.location.href));
  listeners.forEach((l) => l());
}

const useHref = () => useSyncExternalStore(subscribe, href);

export const navigationModule = {
  useRouter: () => ({ replace: navigate, push: navigate, back: () => {}, refresh: () => {}, prefetch: () => {} }),
  usePathname: () => {
    useHref();
    return window.location.pathname;
  },
  useSearchParams: () => {
    const current = useHref();
    return useMemo(() => new URLSearchParams(current.split("?")[1] ?? ""), [current]);
  },
  useParams: () => {
    const current = useHref();
    return useMemo(() => ({ workspaceId: current.split("?")[0]?.split("/")[2] ?? "" }), [current]);
  },
};

export function MockLink({ href: to, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a
      href={to}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
        navigate(to);
      }}
      {...rest}
    />
  );
}
