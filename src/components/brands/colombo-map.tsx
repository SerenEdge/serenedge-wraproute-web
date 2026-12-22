import type { ReactNode } from "react";

/** A drawn map of central Colombo in the kit's map colours: sand blocks, paper roads, clay-tinted water. 640 x 420. */
export function ColomboMap({ children, className = "block w-full" }: { children?: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <rect width="640" height="420" fill="var(--color-sand)" />
      <g fill="var(--color-clay)" fillOpacity="0.28">
        <path d="M0 0H96C104 60 92 96 108 150C122 200 118 250 132 300C142 340 140 380 150 420H0Z" />
        <path d="M196 96C218 74 262 72 272 98C280 122 252 126 254 148C256 172 226 180 210 160C196 142 180 116 196 96Z" />
      </g>
      <path d="M96 0C104 60 92 96 108 150C122 200 118 250 132 300C142 340 140 380 150 420" fill="none" stroke="var(--color-cream)" strokeWidth="7" />
      <path d="M640 262C590 270 566 300 520 304C468 308 452 350 400 356C360 362 340 392 332 420" fill="none" stroke="var(--color-clay)" strokeOpacity="0.28" strokeWidth="9" />
      <path d="M430 214L486 206L494 252L440 262Z M300 30L352 24L358 62L306 70Z" fill="var(--color-clay)" fillOpacity="0.12" />
      <g fill="none" stroke="var(--color-paper)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M128 -10C134 60 124 96 138 150C152 206 146 250 160 300C170 340 166 380 176 430" strokeWidth="11" />
        <path d="M130 40L280 18L420 4 M134 128L186 130 M264 170L404 118L520 104L650 70 M150 214L276 214L392 196L520 184L650 176 M168 300L262 286L380 276L520 262L650 226 M172 376L300 352L430 332L650 334" strokeWidth="7" />
        <path d="M280 18L284 80L276 214L262 286L300 352L306 430 M420 -10L404 118L392 196L380 276L430 332L440 430 M520 -10L520 104L520 184L520 262L556 334L566 430" strokeWidth="7" />
        <path d="M284 80L404 118 M276 214L380 276 M392 196L520 262 M520 104L650 130 M600 -10L612 90L604 180L616 334 M340 34L346 90 M210 292L222 364 M340 206L330 280 M456 112L456 190 M350 344L356 430" strokeWidth="3" />
      </g>
      {children}
    </svg>
  );
}

/** The kit's label, a short word on a sticker shape. `x` and `y` are its middle left. */
export function AreaLabel({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <foreignObject x={x} y={y - 20} width="1" height="40" className="overflow-visible">
      <span className="flex h-full w-max items-center">
        <span className="rounded-md bg-cocoa px-2 py-1 font-display text-[14px] leading-none tracking-[-0.02em] text-cream max-sm:text-[25px]">{children}</span>
      </span>
    </foreignObject>
  );
}
