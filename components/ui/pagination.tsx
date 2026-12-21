import Link from "next/link";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  pages,
  buildHref,
}: {
  page: number;
  pages: number;
  buildHref: (page: number) => string;
}) {
  if (pages <= 1) return null;
  const items: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, page + 2);
  for (let i = start; i <= end; i += 1) items.push(i);

  return (
    <nav aria-label="分页" className="mt-8 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link
          href={buildHref(page - 1)}
          rel="prev"
          className="rounded-[10px] border border-hair px-3 py-1.5 text-sm text-muted hover:text-ink"
        >
          上一页
        </Link>
      ) : null}
      {start > 1 ? <span className="px-1 text-sm text-muted">…</span> : null}
      {items.map((item) => (
        <Link
          key={item}
          href={buildHref(item)}
          aria-current={item === page ? "page" : undefined}
          className={cn(
            "min-w-9 rounded-[10px] border px-3 py-1.5 text-center text-sm",
            item === page
              ? "border-brand/60 bg-brand/20 text-white"
              : "border-hair text-muted hover:text-ink",
          )}
        >
          {item}
        </Link>
      ))}
      {end < pages ? <span className="px-1 text-sm text-muted">…</span> : null}
      {page < pages ? (
        <Link
          href={buildHref(page + 1)}
          rel="next"
          className="rounded-[10px] border border-hair px-3 py-1.5 text-sm text-muted hover:text-ink"
        >
          下一页
        </Link>
      ) : null}
    </nav>
  );
}
