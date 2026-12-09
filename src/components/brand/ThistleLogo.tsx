import Link from "next/link";

interface ThistleLogoProps {
  href?: string;
  inverted?: boolean;
  subtitle?: string;
}

export function ThistleLogo({
  href = "/",
  inverted = false,
  subtitle = "Glasgow Memorial Stationery",
}: ThistleLogoProps) {
  const titleColor = inverted ? "text-white" : "text-thistle-950";
  const subtitleColor = inverted ? "text-thistle-100/80" : "text-stone";
  const badgeBg = inverted
    ? "bg-white/10 border-white/20 text-white"
    : "bg-thistle-100 border-thistle-700/20 text-thistle-900";

  return (
    <Link href={href} className="inline-flex items-center gap-3 group">
      <span
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${badgeBg}`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className="h-6 w-6"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18 4C15.5 7 13.5 10.2 13.5 13.5C13.5 16 15.5 18 18 18C20.5 18 22.5 16 22.5 13.5C22.5 10.2 20.5 7 18 4Z"
            fill="currentColor"
            fillOpacity="0.9"
          />
          <path
            d="M11 11.5C12.2 14 14 16.2 16.5 17.5C14.8 18.8 12.2 18.5 10.5 16.8C9.2 15.4 9.5 13.2 11 11.5Z"
            fill="currentColor"
            fillOpacity="0.65"
          />
          <path
            d="M25 11.5C23.8 14 22 16.2 19.5 17.5C21.2 18.8 23.8 18.5 25.5 16.8C26.8 15.4 26.5 13.2 25 11.5Z"
            fill="currentColor"
            fillOpacity="0.65"
          />
          <path
            d="M13 19.5C13 22.8 15.2 25 18 25C20.8 25 23 22.8 23 19.5H13Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M18 25V32M18 28.5L13.5 26.5M18 28.5L22.5 26.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`font-serif text-xl font-semibold tracking-tight ${titleColor}`}
        >
          Purple Thistle Print
        </span>
        <span className={`text-xs font-medium tracking-wide ${subtitleColor}`}>
          {subtitle}
        </span>
      </span>
    </Link>
  );
}
