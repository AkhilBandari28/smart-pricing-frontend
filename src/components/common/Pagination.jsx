import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn } from '../../utils/helpers';

// Page button component defined outside to avoid recreation during render
const PageButton = ({ page, current = false, disabled = false, onClick, children }) => (
  <button
    onClick={() => !disabled && onClick(page)}
    disabled={disabled}
    className={cn(
      'min-w-[40px] h-10 px-3 rounded-xl font-medium transition-all duration-200',
      current
        ? 'bg-accent-500 text-white shadow-lg shadow-accent-500/25'
        : 'text-primary-600 dark:text-primary-400 hover:bg-surface-100 dark:hover:bg-primary-800',
      disabled && 'opacity-50 cursor-not-allowed'
    )}
  >
    {children}
  </button>
);

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
  showInfo = true,
  className = '',
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate page numbers to show
  const getPageNumbers = () => {
    const pages = [];
    const showPages = 5; // Number of page buttons to show
    
    let startPage = Math.max(1, currentPage - Math.floor(showPages / 2));
    let endPage = Math.min(totalPages, startPage + showPages - 1);
    
    if (endPage - startPage + 1 < showPages) {
      startPage = Math.max(1, endPage - showPages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className={cn('flex flex-col sm:flex-row items-center justify-between gap-4', className)}>
      {showInfo && totalItems > 0 && (
        <p className="text-sm text-surface-500 dark:text-surface-400">
          Showing <span className="font-medium text-primary-900 dark:text-surface-200">{startItem}</span>
          {' '}-{' '}
          <span className="font-medium text-primary-900 dark:text-surface-200">{endItem}</span>
          {' '}of{' '}
          <span className="font-medium text-primary-900 dark:text-surface-200">{totalItems}</span>
          {' '}results
        </p>
      )}
      
      <div className="flex items-center gap-1">
        {/* First page */}
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className={cn(
            'p-2 rounded-xl text-primary-600 dark:text-primary-400',
            'hover:bg-surface-100 dark:hover:bg-primary-800 transition-colors',
            currentPage === 1 && 'opacity-50 cursor-not-allowed'
          )}
          title="First page"
        >
          <ChevronsLeft className="w-5 h-5" />
        </button>
        
        {/* Previous page */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={cn(
            'p-2 rounded-xl text-primary-600 dark:text-primary-400',
            'hover:bg-surface-100 dark:hover:bg-primary-800 transition-colors',
            currentPage === 1 && 'opacity-50 cursor-not-allowed'
          )}
          title="Previous page"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        {/* Page numbers */}
        <div className="flex items-center gap-1 mx-2">
          {pageNumbers[0] > 1 && (
            <>
              <PageButton page={1} onClick={onPageChange}>1</PageButton>
              {pageNumbers[0] > 2 && (
                <span className="px-2 text-surface-400">...</span>
              )}
            </>
          )}
          
          {pageNumbers.map(page => (
            <PageButton key={page} page={page} current={page === currentPage} onClick={onPageChange}>
              {page}
            </PageButton>
          ))}
          
          {pageNumbers[pageNumbers.length - 1] < totalPages && (
            <>
              {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                <span className="px-2 text-surface-400">...</span>
              )}
              <PageButton page={totalPages} onClick={onPageChange}>{totalPages}</PageButton>
            </>
          )}
        </div>
        
        {/* Next page */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={cn(
            'p-2 rounded-xl text-primary-600 dark:text-primary-400',
            'hover:bg-surface-100 dark:hover:bg-primary-800 transition-colors',
            currentPage === totalPages && 'opacity-50 cursor-not-allowed'
          )}
          title="Next page"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        
        {/* Last page */}
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className={cn(
            'p-2 rounded-xl text-primary-600 dark:text-primary-400',
            'hover:bg-surface-100 dark:hover:bg-primary-800 transition-colors',
            currentPage === totalPages && 'opacity-50 cursor-not-allowed'
          )}
          title="Last page"
        >
          <ChevronsRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
