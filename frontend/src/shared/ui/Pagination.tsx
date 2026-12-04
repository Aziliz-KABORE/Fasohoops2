import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-3 pt-4">
      <Button
        variant="outline"
        disabled={page <= 0}
        onClick={() => {
          onPageChange(page - 1);
        }}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        Précédent
      </Button>
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
        Page {page + 1} / {totalPages}
      </span>
      <Button
        variant="outline"
        disabled={page + 1 >= totalPages}
        onClick={() => {
          onPageChange(page + 1);
        }}
      >
        Suivant
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </nav>
  );
}
