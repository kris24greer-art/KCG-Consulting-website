interface KcgMarkProps {
  className?: string;
}

export function KcgMark({ className = 'h-7 w-7' }: KcgMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} shrink-0 rounded border border-white/12 bg-[#161a18]`}
    >
      <path
        d="M11 37L32 16l21 21"
        stroke="#8FA899"
        strokeWidth="4.5"
        strokeLinecap="square"
      />
      <path
        d="M16 48L28 32l7.5 9.5 6.5-7.5L51 48"
        stroke="#EBE8E0"
        strokeWidth="4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
