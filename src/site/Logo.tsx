import { siteConfig } from '@/site.config';

/** The site mark: a pocket on a rounded tile. Original artwork. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="6" fill="var(--accent)" />
      <path
        d="M8 8h8l-3 4h3l-8 5 3-5H8z"
        fill="none"
        stroke="var(--on-accent)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark className="size-6" />
      {/* Below 320 px (a phone at a large page zoom) the header has room for the mark alone. */}
      <span className="text-[15px] font-semibold tracking-tight text-ink max-[20rem]:hidden">
        {siteConfig.name}
      </span>
    </span>
  );
}
