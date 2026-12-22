'use client';

import { useEffect } from 'react';
import type { MouseEvent } from 'react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';

type AdminPaginationProps = {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (pageIndex: number) => void;
  isDisabled?: boolean;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
};

export function AdminPagination({
  pageIndex,
  pageSize,
  totalCount,
  onPageChange,
  isDisabled = false,
  onPageSizeChange,
  pageSizeOptions = [],
}: AdminPaginationProps) {
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
  const currentPage = Math.min(pageIndex, pageCount - 1);
  const firstItem = totalCount === 0 ? 0 : currentPage * pageSize + 1;
  const lastItem = Math.min((currentPage + 1) * pageSize, totalCount);
  const firstVisiblePage = Math.max(
    0,
    Math.min(currentPage - 2, pageCount - 5),
  );
  const visiblePages = Array.from(
    { length: Math.min(pageCount, 5) },
    (_, index) => firstVisiblePage + index,
  );
  const isFirstPage = currentPage === 0;
  const isLastPage = currentPage >= pageCount - 1;

  useEffect(() => {
    if (pageIndex !== currentPage) onPageChange(currentPage);
  }, [currentPage, onPageChange, pageIndex]);

  function navigatePage(nextPage: number) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      onPageChange(Math.max(0, Math.min(nextPage, pageCount - 1)));
    };
  }

  return (
    <div className="grid gap-4 border-t pt-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
      {onPageSizeChange ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Show</span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => {
              onPageSizeChange(Number(value));
              onPageChange(0);
            }}
          >
            <SelectTrigger
              aria-label="Rows per page"
              className="h-9 w-[5.5rem] bg-background"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span>per page</span>
        </div>
      ) : (
        <span />
      )}

      <p className="text-center text-sm text-muted-foreground" aria-live="polite">
        Showing{' '}
        <span className="font-medium text-foreground">
          {firstItem}–{lastItem}
        </span>{' '}
        of <span className="font-medium text-foreground">{totalCount}</span>
      </p>

      <Pagination className="mx-0 w-full justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationLink
              href="#"
              size="icon"
              aria-label="Go to first page"
              aria-disabled={isFirstPage || isDisabled}
              tabIndex={isFirstPage || isDisabled ? -1 : 0}
              className={
                isFirstPage || isDisabled
                  ? 'pointer-events-none opacity-50'
                  : undefined
              }
              onClick={navigatePage(0)}
            >
              <ChevronsLeft aria-hidden="true" className="size-4" />
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink
              href="#"
              size="icon"
              aria-label="Go to previous page"
              aria-disabled={isFirstPage || isDisabled}
              tabIndex={isFirstPage || isDisabled ? -1 : 0}
              className={
                isFirstPage || isDisabled
                  ? 'pointer-events-none opacity-50'
                  : undefined
              }
              onClick={navigatePage(currentPage - 1)}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </PaginationLink>
          </PaginationItem>
          {visiblePages.map((page) => (
            <PaginationItem key={page}>
              <PaginationLink
                href="#"
                isActive={page === currentPage}
                aria-label={`Go to page ${page + 1}`}
                aria-disabled={isDisabled}
                tabIndex={isDisabled ? -1 : 0}
                className={[
                  page === currentPage
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                    : undefined,
                  isDisabled ? 'pointer-events-none opacity-50' : undefined,
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={navigatePage(page)}
              >
                {page + 1}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationLink
              href="#"
              size="icon"
              aria-label="Go to next page"
              aria-disabled={isLastPage || isDisabled}
              tabIndex={isLastPage || isDisabled ? -1 : 0}
              className={
                isLastPage || isDisabled
                  ? 'pointer-events-none opacity-50'
                  : undefined
              }
              onClick={navigatePage(currentPage + 1)}
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink
              href="#"
              size="icon"
              aria-label="Go to last page"
              aria-disabled={isLastPage || isDisabled}
              tabIndex={isLastPage || isDisabled ? -1 : 0}
              className={
                isLastPage || isDisabled
                  ? 'pointer-events-none opacity-50'
                  : undefined
              }
              onClick={navigatePage(pageCount - 1)}
            >
              <ChevronsRight aria-hidden="true" className="size-4" />
            </PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
