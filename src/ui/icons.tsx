import type { ReactNode } from "react";

/** 24px line icon; children are SVG shapes drawn with the current text colour. */
export const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ flexShrink: 0 }}
  >
    {children}
  </svg>
);

/** Three sliders. */
export const SettingsIcon = () => (
  <Icon>
    <path d="M4 6h9M19 6h1M4 12h2M12 12h8M4 18h9M19 18h1" />
    <circle cx="16" cy="6" r="2.5" />
    <circle cx="9" cy="12" r="2.5" />
    <circle cx="16" cy="18" r="2.5" />
  </Icon>
);
