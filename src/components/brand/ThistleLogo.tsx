import Image from "next/image";
import Link from "next/link";

interface ThistleLogoProps {
  href?: string;
  inverted?: boolean;
  subtitle?: string;
}

export function ThistleLogo({
  href = "/",
  inverted = false,
  subtitle = "Bearsden & Glasgow Memorial Print",
}: ThistleLogoProps) {
  const titleColor = inverted ? "text-white" : "text-thistle-950";
  const subtitleColor = inverted ? "text-thistle-100/80" : "text-stone";
  const frameClasses = inverted
    ? "border-white/25 bg-white"
    : "border-thistle-900/15 bg-white";

  return (
    <Link href={href} className="inline-flex items-center gap-3 group">
      <span
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-0.5 shadow-xs ${frameClasses}`}
      >
        <Image
          src="/logo.jpg"
          alt="Purple Thistle Print logo"
          width={44}
          height={44}
          priority
          className="h-full w-full rounded-lg object-contain"
        />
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
