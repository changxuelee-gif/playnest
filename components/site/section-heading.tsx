import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function SectionHeading({
  title,
  subtitle,
  href,
  linkLabel = "查看全部",
  id,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  id?: string;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        <h2 id={id} className="text-lg font-bold text-ink sm:text-xl">
          {title}
        </h2>
        {subtitle ? <p className="mt-0.5 text-xs text-muted sm:text-[13px]">{subtitle}</p> : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-0.5 text-xs text-muted transition-colors hover:text-aqua sm:text-[13px]"
        >
          {linkLabel}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
