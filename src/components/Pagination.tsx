import { ChevronLeft, ChevronRight } from 'lucide-react';
import { hapticSelect } from '../lib/telegram';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  label?: string;
}

function getPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  label = 'Pagination',
}: PaginationProps) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(safePage * pageSize, totalItems);
  const pages = getPageNumbers(safePage, totalPages);

  const goTo = (page: number) => {
    const target = Math.min(Math.max(1, page), totalPages);
    if (target === safePage) return;
    hapticSelect();
    onPageChange(target);
  };

  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-[12px] text-[#71717a] tabular-nums">
        Showing {startIdx}–{endIdx} of {totalItems}
      </p>

      <nav aria-label={label} className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => goTo(safePage - 1)}
          disabled={safePage === 1}
          aria-label="Previous page"
          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-white/[0.08] bg-[#121215] px-2.5 text-[13px] font-medium text-[#d4d4d8] transition-colors hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="ml-1 hidden sm:inline">Prev</span>
        </button>

        <div className="flex items-center gap-1">
          {pages.map((entry, idx) =>
            entry === 'ellipsis' ? (
              <span
                key={`ellipsis-${idx}`}
                className="inline-flex h-9 w-7 items-center justify-center text-[13px] text-[#71717a]"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => goTo(entry)}
                aria-label={`Page ${entry}`}
                aria-current={entry === safePage ? 'page' : undefined}
                className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl px-2 text-[13px] font-medium tabular-nums transition-colors ${
                  entry === safePage
                    ? 'bg-[#e11d48] text-white'
                    : 'border border-white/[0.08] bg-[#121215] text-[#a1a1aa] hover:border-white/20 hover:text-white'
                }`}
              >
                {entry}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => goTo(safePage + 1)}
          disabled={safePage === totalPages}
          aria-label="Next page"
          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-white/[0.08] bg-[#121215] px-2.5 text-[13px] font-medium text-[#d4d4d8] transition-colors hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="mr-1 hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
