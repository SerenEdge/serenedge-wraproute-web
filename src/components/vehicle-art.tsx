import type { ReactNode } from "react";

export type VehicleKind = "tuk" | "ev" | "rosa" | "bus" | "car";

type VehicleArtProps = {
  kind: VehicleKind;
  body: string;
  showSide: boolean;
  showRear: boolean;
  shadow?: { fill: string; opacity: number };
};

const BRAND = "Kalu Coffee · Brewed in Kandy";

function Wheel({ cx, cy, r, hub }: { cx: number; cy: number; r: number; hub: number }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="#2a2621" />
      <circle cx={cx} cy={cy} r={hub} fill="#8f877a" />
    </>
  );
}

type PanelProps = { x: number; y: number; width: number; height: number; textX: number; textY: number; size: number; show: boolean };

function SidePanel({ x, y, width, height, textX, textY, size, show }: PanelProps) {
  if (!show) return null;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx="6" fill="#3b2416" />
      <text x={textX} y={textY} textAnchor="middle" fontFamily="sans-serif" fontWeight="600" fontSize={size} fill="#f3e6d2">
        {BRAND}
      </text>
    </g>
  );
}

function RearPanel({ x, y, width = 12, height, show }: { x: number; y: number; width?: number; height: number; show: boolean }) {
  return show ? <rect x={x} y={y} width={width} height={height} rx="4" fill="#FFC20E" /> : null;
}

function Tuk({ body, showSide, showRear, ev }: { body: string; showSide: boolean; showRear: boolean; ev: boolean }) {
  return (
    <>
      <path d="M104 32 Q106 16 126 16 H334 Q352 16 356 32 L360 48 H104 Z" fill="#3a342c" />
      <rect x="104" y="48" width="18" height="44" fill="#3a342c" />
      <rect x="152" y="70" width="72" height="16" rx="4" fill="#8f877a" />
      <rect x="248" y="48" width="8" height="40" fill="#3a342c" />
      <path d="M300 48 H350 L364 104 H312 Z" fill="#b9c3c8" />
      <path d="M96 104 Q96 86 116 86 H256 V168 H108 Q96 168 96 156 Z" fill={body} />
      <path d="M252 86 H306 Q356 96 374 152 L376 168 H252 Z" fill={body} />
      {ev && (
        <>
          <rect x="318" y="140" width="14" height="8" rx="3" fill="#3a342c" />
          <circle cx="325" cy="132" r="4" fill="#16a34a" />
        </>
      )}
      {showSide && (
        <g textAnchor="middle" fontFamily="sans-serif" fontWeight="600">
          <rect x="110" y="96" width="136" height="62" rx="6" fill="#3b2416" />
          <text x="178" y="126" fontSize="16" fill="#f3e6d2">Kalu Coffee</text>
          <text x="178" y="144" fontSize="10" fill="#d9c3a3">Brewed in Kandy</text>
        </g>
      )}
      <RearPanel x={96} y={92} width={10} height={72} show={showRear} />
      <Wheel cx={140} cy={172} r={20} hub={7} />
      <Wheel cx={360} cy={174} r={20} hub={7} />
      <path d="M300 66 L 284 74" stroke="#2a2621" strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function Windows({ xs, width, height }: { xs: number[]; width: number; height: number }) {
  return xs.map((x) => <rect key={x} x={x} y={height === 34 ? 50 : 46} width={width} height={height} rx="4" />);
}

export function VehicleArt({ kind, body, showSide, showRear, shadow = { fill: "#1f1b16", opacity: 0.08 } }: VehicleArtProps) {
  const shared = { showSide, showRear, body };
  const shadows: Record<VehicleKind, [cx: number, cy: number, rx: number]> = {
    tuk: [236, 196, 170],
    ev: [236, 196, 170],
    rosa: [240, 198, 210],
    bus: [240, 198, 226],
    car: [240, 182, 200],
  };
  const [cx, cy, rx] = shadows[kind];

  const art: Record<VehicleKind, ReactNode> = {
    tuk: <Tuk {...shared} ev={false} />,
    ev: <Tuk {...shared} ev />,
    rosa: (
      <>
        <path d="M40 52 Q40 36 58 36 H396 Q428 36 440 72 L452 150 Q452 168 436 168 H40 Z" fill={body} />
        <g fill="#b9c3c8">
          <Windows xs={[60, 140, 220]} width={70} height={34} />
          <rect x="300" y="50" width="62" height="34" rx="4" />
          <path d="M404 50 Q426 52 434 84 H404 Z" />
        </g>
        <rect x="368" y="92" width="30" height="70" rx="4" fill="#3a342c" opacity="0.6" />
        <SidePanel x={60} y={94} width={298} height={56} textX={209} textY={128} size={20} show={showSide} />
        <RearPanel x={40} y={56} height={104} show={showRear} />
        <Wheel cx={112} cy={170} r={22} hub={8} />
        <Wheel cx={384} cy={170} r={22} hub={8} />
      </>
    ),
    bus: (
      <>
        <path d="M14 48 Q14 32 30 32 H446 Q464 32 466 50 L468 156 Q468 170 454 170 H14 Z" fill={body} />
        <g fill="#b9c3c8">
          <Windows xs={[30, 94, 158, 222, 286]} width={56} height={38} />
          <rect x="350" y="46" width="50" height="38" rx="4" />
          <rect x="430" y="46" width="30" height="60" rx="4" />
        </g>
        <rect x="404" y="94" width="20" height="70" rx="3" fill="#3a342c" opacity="0.6" />
        <SidePanel x={30} y={96} width={364} height={56} textX={212} textY={130} size={22} show={showSide} />
        <RearPanel x={14} y={50} height={112} show={showRear} />
        <Wheel cx={86} cy={172} r={22} hub={8} />
        <Wheel cx={386} cy={172} r={22} hub={8} />
      </>
    ),
    car: (
      <>
        <path d="M50 122 Q52 98 88 94 L148 64 Q158 56 178 56 H300 Q320 56 336 70 L370 94 Q424 98 432 120 L434 152 H50 Z" fill={body} />
        <g fill="#b9c3c8">
          <path d="M162 68 H232 V94 H136 Z" />
          <path d="M242 68 H298 Q312 68 322 78 L338 94 H242 Z" />
        </g>
        <SidePanel x={96} y={102} width={276} height={40} textX={234} textY={128} size={17} show={showSide} />
        <RearPanel x={50} y={104} height={40} show={showRear} />
        <Wheel cx={122} cy={154} r={22} hub={8} />
        <Wheel cx={360} cy={154} r={22} hub={8} />
      </>
    ),
  };

  return (
    <svg width="100%" viewBox="0 0 480 220" aria-hidden="true" className="max-w-[560px]">
      <ellipse cx={cx} cy={cy} rx={rx} ry="6" fill={shadow.fill} opacity={shadow.opacity} />
      {art[kind]}
    </svg>
  );
}
