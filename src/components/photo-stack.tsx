import Image from "next/image";

/**
 * Hero photos — the same four images, sizes, tilt, border and shadow as the live site (less overlap).
 * Hover/focus: the photo straightens, lifts, turns to colour and shows a caption; the others step back.
 * Pure CSS; respects prefers-reduced-motion.
 */
const PHOTOS = [
  { src: "/hero/live-01.webp", color: "/hero/live-01-color.webp", alt: "Ali leading a design review in front of a wall screen", caption: "Leading design reviews", rotate: -3.6, y: 0, ml: 0 },
  { src: "/hero/live-02.webp", color: "/hero/live-02-color.webp", alt: "Ali in a working session with engineers around a table", caption: "Working sessions with engineers", rotate: 2.1, y: 27, ml: -28 },
  { src: "/hero/live-03.webp", color: "/hero/live-03-color.webp", alt: "A team testing a product on their phones", caption: "Testing with real users", rotate: -4, y: -12, ml: -12 },
  { src: "/hero/live-04.webp", color: "/hero/live-04-color.webp", alt: "Ali building and testing a product on a laptop and phone", caption: "Building it in code", rotate: -2.2, y: 13, ml: -12 },
];

export function PhotoStack() {
  return (
    // One overlapping row everywhere; on phones the photos are a little bigger (28vw) with slightly more overlap so they still fit.
    <ul className="group/stack mx-auto flex w-full items-start justify-center pb-8" aria-label="Ali at work">
      {PHOTOS.map((p, i) => (
        <li
          key={p.src}
          tabIndex={0}
          style={
            {
              "--r": `${p.rotate}deg`,
              "--y": `${p.y}px`,
              "--ml": i === 0 ? "0px" : `calc(${p.ml}px * var(--ov))`,
              zIndex: i + 1,
            } as React.CSSProperties
          }
          className={`group/photo relative w-[28vw] shrink-0 [--ov:1.2] ml-[var(--ml)] sm:w-[var(--photo-w,clamp(92px,24vw,226px))] sm:[--ov:1] overflow-hidden rounded-[12px] border-[3px] border-white bg-white shadow-[7px_7px_28px_rgb(0_0_0/0.25)] outline-none [transform:translateY(var(--y))_rotate(var(--r))_scale(1.035)] sm:rounded-[16px] sm:border-4
            motion-safe:transition-[transform,opacity,filter,box-shadow] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.2,.8,.2,1)]
            group-hover/stack:opacity-60 group-hover/stack:blur-[0.5px] group-hover/stack:[transform:translateY(var(--y))_rotate(var(--r))_scale(0.99)]
            hover:!z-20 hover:!opacity-100 hover:!blur-none hover:!shadow-[10px_18px_40px_rgb(0_0_0/0.3)] hover:![transform:translateY(calc(var(--y)-14px))_rotate(0deg)_scale(1.1)]
            focus-visible:!z-20 focus-visible:!opacity-100 focus-visible:!blur-none focus-visible:![transform:translateY(calc(var(--y)-14px))_rotate(0deg)_scale(1.1)] focus-visible:ring-2 focus-visible:ring-ink`}
        >
          <Image
            src={p.src}
            alt={p.alt}
            width={632}
            height={716}
            priority
            fetchPriority="high"
            quality={90}
            sizes="(max-width: 640px) 28vw, (max-width: 960px) 24vw, 226px"
            className="aspect-[226/256] h-auto w-full object-cover"
          />
          {p.color && (
            <Image
              src={p.color}
              alt=""
              aria-hidden="true"
              width={632}
              height={716}
              sizes="(max-width: 640px) 28vw, (max-width: 960px) 24vw, 226px"
              quality={90}
              className="pointer-events-none absolute inset-0 aspect-[226/256] h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover/photo:opacity-100 group-focus-visible/photo:opacity-100"
            />
          )}
          <span className="pointer-events-none absolute inset-x-2 bottom-2 hidden translate-y-3 rounded-[8px] bg-white/95 px-2.5 py-1.5 text-left text-xs font-semibold text-ink opacity-0 shadow-sm transition-[opacity,transform] duration-300 group-hover/photo:translate-y-0 group-hover/photo:opacity-100 group-focus-visible/photo:translate-y-0 group-focus-visible/photo:opacity-100 sm:block">
            {p.caption}
          </span>
        </li>
      ))}
    </ul>
  );
}
