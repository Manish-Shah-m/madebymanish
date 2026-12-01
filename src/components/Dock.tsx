import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { navItems, site, type NavId } from "@/config";
import {
  BriefcaseIcon,
  FlaskIcon,
  GithubIcon,
  HomeIcon,
  InstagramIcon,
  LayersIcon,
  MailIcon,
  MoonIcon,
  SunIcon,
  UserIcon,
  ArrowUR,
} from "./icons";
import type { Theme } from "@/lib/useTheme";

const icons: Record<NavId, ComponentType<{ size?: number }>> = {
  home: HomeIcon,
  about: UserIcon,
  projects: BriefcaseIcon,
  lab: FlaskIcon,
  services: LayersIcon,
  contact: MailIcon,
};

const BASE = 46;
const PEAK = 68;
const spring = { type: "spring", stiffness: 420, damping: 30, mass: 0.7 } as const;

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const on = () => setFine(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return fine;
}

interface ItemProps {
  id: string;
  label: string;
  n: string;
  active: boolean;
  mouseX: MotionValue<number>;
  magnify: boolean;
  onClick: () => void;
  children: (size: MotionValue<number>) => React.ReactNode;
  expanded?: boolean;
  haspopup?: boolean;
  tip?: string;
}

function DockItem({ id, label, n, active, mouseX, magnify, onClick, children, expanded, haspopup, tip }: ItemProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const dist = useTransform(mouseX, (v) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? v - (r.left + r.width / 2) : 9999;
  });
  const raw = useTransform(dist, [-150, -70, 0, 70, 150], [BASE, BASE + 6, PEAK, BASE + 6, BASE]);
  const size = useSpring(raw, { stiffness: 340, damping: 22, mass: 0.45 });
  const iconScale = useTransform(size, [BASE, PEAK], [1, 1.28]);

  return (
    <div className="relative flex flex-col items-center">
      <motion.button
        ref={ref}
        type="button"
        data-dock-item
        onClick={onClick}
        aria-label={label}
        aria-current={active ? "page" : undefined}
        aria-expanded={expanded}
        aria-haspopup={haspopup ? "true" : undefined}
        style={magnify ? { width: size, height: size } : undefined}
        whileTap={{ scale: 0.9 }}
        className={`group relative grid h-10 w-10 place-items-center rounded-[15px] outline-none transition-colors sm:h-[46px] sm:w-[46px] focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
          active ? "text-paper" : "text-ink hover:bg-ink/[0.07]"
        }`}
      >
        {active && (
          <motion.span
            layoutId="dock-active"
            transition={spring}
            className="absolute inset-0 rounded-[15px] bg-ink shadow-[0_6px_14px_-6px_rgb(var(--shadow)_/_0.6)]"
          />
        )}
        <motion.span
          className="relative grid place-items-center transition-transform duration-300 ease-out group-hover:-translate-y-[2px] group-hover:-rotate-[5deg] group-active:rotate-0"
          style={magnify ? { scale: iconScale } : undefined}
        >
          {children(size)}
        </motion.span>

        {/* tooltip — a little paper tag, slightly askew */}
        <span
          role="tooltip"
          id={`tip-${id}`}
          className="pointer-events-none absolute -top-[2.35rem] left-1/2 z-10 hidden -translate-x-1/2 -rotate-[2.5deg] whitespace-nowrap rounded-[7px] border border-ink/20 bg-ink px-2 py-[3px] font-mono text-[11px] tracking-wide text-paper opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-y-0.5 group-hover:opacity-100 group-focus-visible:-translate-y-0.5 group-focus-visible:opacity-100 sm:block"
        >
          <span className="text-accent">{n}</span> {tip ?? label}
          <span className="absolute -bottom-[3px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 bg-ink" />
        </span>
      </motion.button>

      {/* indicator: a hand-drawn squiggle that travels between items */}
      <div className="mt-[3px] flex h-[6px] w-full justify-center" aria-hidden="true">
        {active && (
          <motion.svg layoutId="dock-squiggle" transition={spring} width="22" height="6" viewBox="0 0 22 6" fill="none">
            <path
              className="squiggle-flow"
              d="M1 3.2C3.2.6 5.2.6 7 3s3.8 2.6 5.6.2S16.4.4 18.4 3c.9 1.1 1.9 1.3 2.8.6"
              stroke="var(--accent)"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </motion.svg>
        )}
      </div>
    </div>
  );
}

const contactLinks = [
  { label: "Email", sub: site.email, href: `mailto:${site.email}`, icon: MailIcon, external: false },
  { label: "Instagram", sub: site.instagramHandle, href: site.instagram, icon: InstagramIcon, external: true },
  { label: "GitHub", sub: site.githubHandle, href: site.github, icon: GithubIcon, external: true },
];

export function Dock({
  active,
  onNavigate,
  theme,
  onToggleTheme,
}: {
  active: NavId | null;
  onNavigate: (id: NavId) => void;
  theme: Theme;
  onToggleTheme: () => void;
}) {
  const mouseX = useMotionValue(Infinity);
  const magnify = useFinePointer();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  // close the contact submenu on outside click / escape
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        wrap.current?.querySelector<HTMLElement>('[aria-haspopup="true"]')?.focus();
      }
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  // arrow-key roving between dock items
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const items = Array.from(wrap.current?.querySelectorAll<HTMLElement>("[data-dock-item]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    items[(i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length].focus();
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(0.6rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-2 sm:bottom-5">
      <motion.div
        ref={wrap}
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.5 }}
        className="relative pointer-events-auto"
      >
        {/* contact submenu */}
        <AnimatePresence>
          {open && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 12, scale: 0.92, rotate: 1.5 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              style={{ transformOrigin: "85% 100%" }}
              className="absolute bottom-[calc(100%+14px)] right-0 w-[min(18rem,calc(100vw-1rem))] origin-bottom-right rounded-[20px] border border-line bg-paper/95 p-1.5 shadow-[0_24px_50px_-18px_rgb(var(--shadow)_/_0.55)] backdrop-blur-md"
            >
              <p className="px-3 pb-1 pt-2 font-hand text-lg leading-none text-accent">say hello —</p>
              <ul>
                {contactLinks.map((l, i) => (
                  <motion.li
                    key={l.label}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.05 }}
                  >
                    <a
                      href={l.href}
                      target={l.external ? "_blank" : undefined}
                      rel={l.external ? "noopener noreferrer" : undefined}
                      className="group/l flex items-center gap-3 rounded-[14px] px-3 py-2.5 transition-colors hover:bg-ink/[0.07]"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] border border-line text-ink transition-colors group-hover/l:border-transparent group-hover/l:bg-ink group-hover/l:text-paper">
                        <l.icon size={18} />
                      </span>
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block text-sm font-semibold">{l.label}</span>
                        <span className="block truncate font-mono text-[11px] text-muted">{l.sub}</span>
                      </span>
                      <ArrowUR size={16} className="text-muted transition-transform group-hover/l:translate-x-0.5 group-hover/l:-translate-y-0.5" />
                    </a>
                  </motion.li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onNavigate("contact");
                }}
                className="mt-1 w-full rounded-[12px] border-t border-dashed border-line px-3 py-2 text-left font-mono text-[11px] uppercase tracking-widest text-muted transition-colors hover:text-ink"
              >
                or write a message ↓
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <nav
          aria-label="Primary"
          onKeyDown={onKeyDown}
          onPointerMove={(e) => e.pointerType === "mouse" && mouseX.set(e.clientX)}
          onPointerLeave={() => mouseX.set(Infinity)}
          className="relative flex items-end gap-[2px] rounded-[26px] border border-line bg-paper/85 p-[5px] pb-[3px] shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_22px_44px_-16px_rgb(var(--shadow)_/_0.5),0_3px_8px_-3px_rgb(var(--shadow)_/_0.25)] backdrop-blur-xl sm:gap-1 sm:p-[7px] sm:pb-[4px]"
        >
          {/* hairline inner frame — gives the tray a hardware feel */}
          <span className="pointer-events-none absolute inset-[3px] rounded-[23px] border border-line/70" aria-hidden="true" />

          {/* monogram tab: the asymmetric heart of the dock */}
          <div className="relative mb-[9px] hidden h-[46px] items-center gap-2 pl-2 pr-3 sm:flex" aria-hidden="true">
            <span className="relative grid h-[38px] w-[38px] place-items-center rounded-[13px_13px_13px_5px] bg-accent text-onaccent">
              <span className="font-display text-[1.35rem] italic leading-none" style={{ fontWeight: 600 }}>
                m
              </span>
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-paper bg-sun" />
            </span>
          </div>
          <span className="mb-[9px] hidden h-7 w-px self-center border-l border-dashed border-line sm:block" aria-hidden="true" />

          {navItems.map((item) => {
            const Icon = icons[item.id];
            if (item.id === "contact") {
              return (
                <DockItem
                  key={item.id}
                  id={item.id}
                  label="Contact"
                  n={item.n}
                  tip={open ? "Close" : "Contact"}
                  active={active === "contact" || open}
                  mouseX={mouseX}
                  magnify={magnify}
                  expanded={open}
                  haspopup
                  onClick={() => setOpen((o) => !o)}
                >
                  {() => <Icon size={22} />}
                </DockItem>
              );
            }
            return (
              <DockItem
                key={item.id}
                id={item.id}
                label={item.label}
                n={item.n}
                active={active === item.id && !open}
                mouseX={mouseX}
                magnify={magnify}
                onClick={() => {
                  setOpen(false);
                  onNavigate(item.id);
                }}
              >
                {() => <Icon size={22} />}
              </DockItem>
            );
          })}

          <span className="mb-[9px] h-7 w-px self-center border-l border-dashed border-line" aria-hidden="true" />

          {/* theme switch */}
          <div className="relative flex flex-col items-center">
            <button
              type="button"
              data-dock-item
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="group relative grid h-10 w-10 place-items-center rounded-[15px] text-ink outline-none transition-colors hover:bg-ink/[0.07] sm:h-[46px] sm:w-[46px] focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="grid h-full w-full place-items-center overflow-hidden rounded-[15px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={theme}
                    initial={{ y: 18, rotate: -50, opacity: 0 }}
                    animate={{ y: 0, rotate: 0, opacity: 1 }}
                    exit={{ y: -18, rotate: 50, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="grid place-items-center"
                  >
                    {theme === "dark" ? <SunIcon size={21} /> : <MoonIcon size={21} />}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span
                role="tooltip"
                className="pointer-events-none absolute -top-[2.35rem] left-1/2 z-10 hidden -translate-x-1/2 rotate-[2deg] whitespace-nowrap rounded-[7px] bg-ink px-2 py-[3px] font-mono text-[11px] text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block"
                style={{ overflow: "visible" }}
              >
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </span>
            </button>
            <div className="mt-[3px] h-[6px]" />
          </div>
        </nav>
      </motion.div>
    </div>
  );
}
