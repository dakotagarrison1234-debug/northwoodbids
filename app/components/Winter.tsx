"use client";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

/**
 * Holiday season: Dec 1 through Jan 6 on the Michigan calendar. Switches itself
 * on and off (re-checks every minute), decided on the client so cached HTML is
 * always the plain site. Everything here is decoration only: absolutely
 * positioned or pseudo-elements, pointer-events off, nothing that can shift
 * layout or cover a button. Motion stops for reduced-motion users.
 */
export function isHolidaySeason(now: Date = new Date()): boolean {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Detroit", month: "numeric", day: "numeric" }).formatToParts(now);
  const month = Number(p.find((x) => x.type === "month")?.value);
  const day = Number(p.find((x) => x.type === "day")?.value);
  return month === 12 || (month === 1 && day <= 6);
}

function subscribeClock(cb: () => void) {
  const id = window.setInterval(cb, 60_000);
  return () => window.clearInterval(id);
}

export function useHoliday(): boolean {
  return useSyncExternalStore(subscribeClock, () => isHolidaySeason(), () => false);
}

/**
 * Same switch, but decided on the server too, for things that would flash if
 * swapped after load (the hero picture). Hydration reads the same date.
 */
export function useHolidayNow(): boolean {
  return useSyncExternalStore(subscribeClock, () => isHolidaySeason(), () => isHolidaySeason());
}

/** Staff tools, the arcade and printables keep their normal look. */
const SKIP = ["/admin", "/superadmin", "/play", "/invoice", "/labels", "/print"];

/**
 * Mount once in the root layout: puts data-xmas on <html> for customer pages,
 * which switches on the ribbon section headers, snow-capped cards and the
 * gift-wrapped giveaway in globals.css.
 */
export function WinterRoot() {
  const on = useHoliday();
  const pathname = usePathname() ?? "/";
  const active = on && !SKIP.some((p) => pathname === p || pathname.startsWith(p + "/"));
  useEffect(() => {
    const el = document.documentElement;
    if (active) el.setAttribute("data-xmas", "1");
    else el.removeAttribute("data-xmas");
    return () => el.removeAttribute("data-xmas");
  }, [active]);
  return null;
}

const BULBS = ["#e5322d", "#2f9e57", "#f0b429", "#2f7fe0", "#e5322d", "#f0b429", "#2f9e57", "#c04ad6"];

/**
 * A strand of Christmas lights: a green wire with bulbs that twinkle out of
 * step. Fills its container's width; fewer bulbs show on phones.
 */
export function LightStrand({ className = "", count = 28 }: { className?: string; count?: number }) {
  const on = useHoliday();
  if (!on) return null;
  const pos = /(^|\s)absolute(\s|$)/.test(className) ? "" : "relative";
  return (
    <div aria-hidden className={`nb-lights pointer-events-none ${pos} h-[18px] ${className}`}>
      <div className="absolute inset-x-0 top-[3px] h-[2px] bg-[#1f4d2c] rounded-full" />
      <div className="absolute inset-x-0 top-0 flex justify-around px-2">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={`flex flex-col items-center ${i % 2 === 1 ? "max-sm:hidden" : ""}`}>
            <span className="w-[5px] h-[5px] mt-[2px] rounded-[1px] bg-[#1f4d2c]" />
            <span
              className="nb-bulb w-[8px] h-[11px] rounded-b-full rounded-t-[40%]"
              style={{ background: BULBS[i % BULBS.length], color: BULBS[i % BULBS.length], animationDelay: `${(i * 0.37) % 2.4}s` }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Soft falling snow for the hero. Light on purpose: under 40 flakes. */
export function Snowfall({ count = 36 }: { count?: number }) {
  const on = useHoliday();
  // Fixed pseudo-random layout so the flakes don't jump between renders.
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
        return { left: r(1) * 100, size: 3 + r(2) * 5, dur: 7 + r(3) * 8, delay: -r(4) * 14, drift: (r(5) - 0.5) * 60, op: 0.55 + r(6) * 0.4 };
      }),
    [count]
  );
  if (!on) return null;
  return (
    <div aria-hidden className="nb-snow pointer-events-none absolute inset-0 overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="nb-flake absolute -top-3 rounded-full bg-white"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.op,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            ["--drift" as string]: `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

/** A red satin bow. */
export function Bow({ className = "w-10 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" className={className} aria-hidden>
      <path d="M32 22 C20 6 4 6 6 20 C8 32 22 30 32 24 Z" fill="#c8102e" />
      <path d="M32 22 C44 6 60 6 58 20 C56 32 42 30 32 24 Z" fill="#c8102e" />
      <path d="M32 22 C24 12 12 12 13 20 C14 26 24 26 32 23 Z" fill="#9c0c22" opacity=".55" />
      <path d="M32 22 C40 12 52 12 51 20 C50 26 40 26 32 23 Z" fill="#9c0c22" opacity=".55" />
      <path d="M30 25 L20 46 L27 42 L30 47 L32 26 Z" fill="#b00e28" />
      <path d="M34 25 L44 46 L37 42 L34 47 L32 26 Z" fill="#b00e28" />
      <ellipse cx="32" cy="23" rx="6" ry="5" fill="#e0213d" />
      <ellipse cx="30.5" cy="21.5" rx="2" ry="1.4" fill="#ff8a9a" opacity=".7" />
    </svg>
  );
}

/**
 * A Santa hat resting on the top of the logo's "N". The logo is a square image
 * with the letters starting ~16% down, so the hat is placed in percentages of
 * the logo box and scales with it at every size.
 */
export function LogoSantaHat() {
  const on = useHoliday();
  if (!on) return null;
  return (
    <svg
      viewBox="0 0 60 48"
      className="pointer-events-none absolute left-[-9%] top-[-12%] w-[54%] h-auto -rotate-[16deg] drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]"
      aria-hidden
    >
      <path d="M8 38C10 24 20 10 36 7C46 5 54 10 55 21C51 16 46 14 42 16C46 23 48 30 50 38Z" fill="#d6202f" />
      <path d="M42 16C46 23 48 30 50 38L44 38C43 30 41 23 38 18Z" fill="#a8121f" opacity=".55" />
      <circle cx="55" cy="23" r="5.5" fill="#fff" />
      <rect x="2" y="33" width="52" height="11" rx="5.5" fill="#fff" />
    </svg>
  );
}

/** Footer: a snowy edge over the pine ridge and a holiday line. */
export function FooterWinter() {
  const on = useHoliday();
  if (!on) return null;
  return (
    <>
      <div aria-hidden className="nb-footer-snow pointer-events-none absolute inset-x-0 bottom-0 h-6" />
      <p className="pointer-events-none absolute inset-x-0 top-1.5 sm:top-4 text-center font-display font-black text-[17px] sm:text-xl text-[#2f5d3a]">
        Happy holidays from Corunna &amp; Gladwin
      </p>
    </>
  );
}
