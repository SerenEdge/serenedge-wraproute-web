type LogoMarkProps = { size?: number; inverted?: boolean };

export function LogoMark({ size = 32, inverted = false }: LogoMarkProps) {
  const tile = inverted ? "var(--color-lagoon)" : "var(--color-coral)";
  const route = inverted ? "var(--color-coral)" : "var(--color-lagoon)";

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill={tile} />
      <path d="M7 24 C 14 24, 12 9, 19 9 S 25 13, 25 13" fill="none" stroke={route} strokeWidth="3" strokeLinecap="round" />
      <circle cx="25" cy="13" r="3.5" fill={route} />
    </svg>
  );
}
