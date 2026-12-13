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

/** A sprig of holly: two leaves and three berries. Mirror with -scale-x-100. */
export function HollySprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden>
      <path d="M30 22 C20 8 6 6 1 13 C5 13 6 16 4 19 C8 18 10 21 9 24 C15 21 22 25 30 22Z" fill="#2f6b3f" />
      <path d="M30 22 C40 6 54 4 61 10 C57 11 56 14 58 17 C54 17 52 20 53 23 C47 20 39 25 30 22Z" fill="#1f4d2c" />
      <path d="M29 21 C21 13 12 11 6 14 M31 21 C40 12 49 10 56 12" stroke="#0f2c18" strokeWidth="1" fill="none" opacity=".55" />
      <circle cx="26" cy="26" r="5.2" fill="#b3122e" />
      <circle cx="35.5" cy="26.5" r="5.2" fill="#c8102e" />
      <circle cx="31" cy="19" r="5.2" fill="#d61f3a" />
      <circle cx="29.6" cy="17.4" r="1.5" fill="#ff9aa8" opacity=".8" />
      <circle cx="24.6" cy="24.4" r="1.3" fill="#ff9aa8" opacity=".6" />
    </svg>
  );
}

/** Gold satin bow for the gift-season ribbon. */
function GoldBow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" className={className} aria-hidden>
      <path d="M32 22C20 6 4 6 6 20c2 12 16 10 26 4z" fill="#e2b04f" />
      <path d="M32 22C44 6 60 6 58 20c-2 12-16 10-26 4z" fill="#e2b04f" />
      <path d="M32 22c-8-10-20-10-19-2 1 6 11 6 19 3z" fill="#a8761f" opacity=".5" />
      <path d="M32 22c8-10 20-10 19-2-1 6-11 6-19 3z" fill="#a8761f" opacity=".5" />
      <path d="M30 25 20 46l7-4 3 5 2-21z" fill="#c9952f" />
      <path d="M34 25l10 21-7-4-3 5-2-21z" fill="#c9952f" />
      <ellipse cx="32" cy="23" rx="6" ry="5" fill="#f2c96a" />
      <ellipse cx="30.5" cy="21.5" rx="2" ry="1.4" fill="#fff3cf" opacity=".85" />
    </svg>
  );
}

/**
 * Footer holiday card, on the dark walnut so it always reads: lights strung
 * across the top, a little snow, holly in the corners, a big greeting, a thank
 * you and the one holiday fact people ask about (Corunna is open 24/7).
 */
export function HolidayGreeting() {
  const on = useHoliday();
  if (!on) return null;
  return (
    <section
      aria-label="Happy holidays"
      className="relative mb-10 overflow-hidden rounded-3xl border border-[#d9a441]/25 bg-[radial-gradient(120%_90%_at_50%_0%,#4a3220_0%,#2a1c10_72%)] px-5 sm:px-10 pt-11 pb-8 sm:pt-12 sm:pb-10 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_40px_-24px_rgba(0,0,0,0.8)]"
    >
      <Snowfall count={18} />
      <LightStrand className="absolute inset-x-3 top-0" count={24} />
      <HollySprig className="pointer-events-none absolute left-2 top-6 w-11 sm:left-5 sm:top-7 sm:w-16 -rotate-12" />
      <HollySprig className="pointer-events-none absolute right-2 top-6 w-11 sm:right-5 sm:top-7 sm:w-16 -scale-x-100 rotate-12" />
      <div className="relative">
        <p className="text-[13px] font-black uppercase tracking-[0.22em] text-[#e2b04f]">Season&apos;s greetings</p>
        <h2 className="mt-2 font-display font-black text-[clamp(2.1rem,9vw,3.4rem)] leading-[0.95] tracking-tight text-[#fbf4e6] [text-shadow:0_2px_18px_rgba(0,0,0,0.45)]">
          Happy Holidays
        </h2>
        <p className="mt-3 mx-auto max-w-md text-[15px] sm:text-base leading-relaxed text-[#ddd0b6]">
          From our barns in Corunna and Gladwin, thank you for bidding local this year.
        </p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1f4d2c] ring-1 ring-[#4a7c59]/70 px-4 py-2 text-sm font-bold text-[#e6f2e4]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#7fd18b] shadow-[0_0_8px_#7fd18b]" />
          Corunna pickup is open 24/7
        </p>
      </div>
    </section>
  );
}

/**
 * Home page, under the hero: a cranberry "gift season" ribbon wrapped with a
 * gold ribbon and bow, linking to the live auctions.
 */
export function GiftSeasonBand() {
  const on = useHoliday();
  if (!on) return null;
  return (
    <div className="px-5 sm:px-8 pt-5 sm:pt-7 max-w-6xl mx-auto">
      <a
        href="#live-auctions"
        className="group relative flex items-center gap-3 sm:gap-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#8a0e21] via-[#a8132b] to-[#8a0e21] pl-[62px] sm:pl-[104px] pr-3 sm:pr-5 py-3 sm:py-4 text-white shadow-[0_14px_30px_-16px_rgba(138,14,33,0.85)] ring-1 ring-inset ring-white/10"
      >
        <span aria-hidden className="nb-giftband-snow pointer-events-none absolute inset-0" />
        {/* the wrapping: a gold ribbon down the left with a bow tied on it */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-[22px] sm:left-[44px] w-3 bg-gradient-to-r from-[#f0c66a] via-[#d9a441] to-[#b6842b]" />
        <GoldBow className="pointer-events-none absolute left-[0px] sm:left-[20px] top-1/2 -translate-y-1/2 w-14 h-11 sm:w-[60px] sm:h-[46px] drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]" />
        <span className="relative min-w-0 flex-1">
          <span className="block text-[12px] sm:text-[13px] font-black uppercase tracking-[0.2em] text-[#f6d58e]">Gift season</span>
          <span className="block font-display font-black text-[16px] min-[380px]:text-[17px] sm:text-[22px] leading-tight">Holiday gifts from $2</span>
          <span className="hidden sm:block text-[15px] text-[#f8dfe2] mt-0.5">Win it, then pick it up in Corunna any time, day or night.</span>
        </span>
        <span className="relative shrink-0 inline-flex items-center gap-1.5 h-10 sm:h-11 px-3.5 sm:px-5 rounded-full bg-[#fbf4e6] text-[#8a0e21] text-[14px] sm:text-[15px] font-black shadow-[0_6px_16px_-8px_rgba(0,0,0,0.6)] transition-colors group-hover:bg-white">
          Shop<span className="hidden sm:inline"> live lots</span>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </a>
    </div>
  );
}

/** Lights and a little snow for the dark closing card on the home page. */
export function CtaWinter() {
  const on = useHoliday();
  if (!on) return null;
  return (
    <>
      <Snowfall count={24} />
      <LightStrand className="absolute inset-x-4 top-0" count={26} />
    </>
  );
}
