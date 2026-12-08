export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-tight">
      <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
        <rect x="1.5" y="1.5" width="17" height="17" rx="5" fill="currentColor" />
        <rect x="5.5" y="5.5" width="9" height="9" rx="2" fill="none" stroke="var(--background)" strokeWidth="1.75" />
        <path d="M14.5 9.5v5h-5" fill="none" stroke="var(--background)" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
      FrameDesk
    </span>
  );
}
