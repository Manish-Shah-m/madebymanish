import type { ReactNode, SVGProps } from "react";

/**
 * A custom icon set. Strokes are deliberately a touch uneven —
 * drawn on a 24px grid but never perfectly symmetrical.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 22, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const HomeIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 11.3 12.2 3.7l8.4 7.8" />
    <path d="M5.6 10.1v9.4c0 .4.3.7.7.7h11.6c.4 0 .7-.3.7-.7v-9.2" />
    <path d="M10 20.2v-5.3c0-.5.4-.9.9-.9h2.2c.5 0 .9.4.9.9v5.3" />
  </Base>
);

export const UserIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 4.3c-1.9 0-3.4 1.5-3.4 3.5s1.5 3.6 3.4 3.6 3.5-1.6 3.5-3.6S13.9 4.3 12 4.3Z" />
    <path d="M4.6 20.2c.6-3.8 3.7-6 7.4-6s6.8 2.2 7.4 6" />
  </Base>
);

export const BriefcaseIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.4" y="7.4" width="17.2" height="12.6" rx="2.4" />
    <path d="M8.6 7.4V5.7c0-.9.7-1.6 1.6-1.6h3.6c.9 0 1.6.7 1.6 1.6v1.7" />
    <path d="M3.6 13h16.8" />
    <path d="M10.6 12.8v1.8h2.8v-1.8" />
  </Base>
);

export const FlaskIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M9.4 3.6h5.3" />
    <path d="M10.2 3.8v5.6l-5.3 9c-.8 1.4.2 2.8 1.7 2.8h10.8c1.5 0 2.5-1.4 1.7-2.8l-5.3-9V3.8" />
    <path d="M7.6 14.7c1.6-.8 3.2.6 4.6.2 1.4-.4 2.6-.8 4.2.1" />
    <circle cx="11" cy="17.6" r=".5" fill="currentColor" />
    <circle cx="14.2" cy="18.2" r=".4" fill="currentColor" />
  </Base>
);

export const LayersIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.5 21 8.4l-9 4.9-9-4.9Z" />
    <path d="m3.4 12.6 8.6 4.8 8.6-4.8" />
    <path d="m3.4 16.7 8.6 4.6 8.6-4.6" />
  </Base>
);

export const MailIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="3" y="5.4" width="18" height="13.4" rx="2.6" />
    <path d="m3.8 7.6 8.2 6 8.2-6" />
  </Base>
);

export const SunIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="3.9" />
    <path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4" />
  </Base>
);

export const MoonIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M20.2 14.3A8.3 8.3 0 0 1 9.7 3.8a8.3 8.3 0 1 0 10.5 10.5Z" />
    <path d="M16.5 4.5v2M15.5 5.5h2" strokeWidth={1.4} />
  </Base>
);

export const InstagramIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.9" r=".6" fill="currentColor" />
  </Base>
);

export const GithubIcon = ({ size = 22, ...rest }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...rest}>
    <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
  </svg>
);

/** hand-drawn arrow glyph used in links */
export const ArrowUR = (p: IconProps) => (
  <Base {...p} strokeWidth={1.8}>
    <path d="M6.5 17.4 17.2 6.8" />
    <path d="M8.6 6.6c2.7-.2 5.6-.1 8.7.2.2 3 .3 5.9.1 8.6" />
  </Base>
);
