export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="PlayNest 游巢 标志"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="pn-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C5CFC" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="17" fill="url(#pn-grad)" />
      <rect x="20" y="10" width="20" height="44" rx="5" fill="#F4F7FF" opacity="0.96" />
      <rect x="10" y="21" width="44" height="20" rx="5" fill="#F4F7FF" opacity="0.96" />
      <circle cx="46" cy="14" r="5.6" fill="#0B1020" opacity="0.55" />
      <circle cx="47" cy="41" r="4.2" fill="#F4F7FF" opacity="0.9" />
    </svg>
  );
}

export function LogoLockup({ size = 30 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-bold tracking-tight text-ink">PlayNest</span>
        <span className="text-[11px] font-medium text-muted">游巢</span>
      </span>
    </span>
  );
}
