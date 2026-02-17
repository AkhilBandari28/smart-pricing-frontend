import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Filter,
  Grid,
  List,
  SlidersHorizontal,
  X,
  ChevronDown,
  Package,
} from "lucide-react";
import { productsAPI } from "../../services/api";
import {
  Button,
  Input,
  Card,
  Pagination,
  EmptyState,
  SkeletonProductCard,
} from "../../components/common";
import ProductCard from "../../components/products/ProductCard";
import { debounce, cn } from "../../utils/helpers";
import toast from "react-hot-toast";

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [showFilters, setShowFilters] = useState(false);

  // Pagination
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  });

  // Filters
  const [filters, setFilters] = useState({
    search: searchParams.get("q") || "",
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sortBy: searchParams.get("sortBy") || "createdAt",
    sortOrder: searchParams.get("sortOrder") || "desc",
  });

  const categories = [
    "All Categories",
    "Electronics",
    "Fashion",
    "Home & Garden",
    "Sports",
    "Books",
    "Toys",
    "Beauty",
    "Automotive",
  ];

  const sortOptions = [
    { value: "createdAt:desc", label: "Newest First" },
    { value: "createdAt:asc", label: "Oldest First" },
    { value: "price:asc", label: "Price: Low to High" },
    { value: "price:desc", label: "Price: High to Low" },
    { value: "name:asc", label: "Name: A to Z" },
    { value: "name:desc", label: "Name: Z to A" },
  ];

  // Fetch products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      };

      if (filters.search) params.q = filters.search;
      if (filters.category && filters.category !== "All Categories") {
        params.category = filters.category;
      }
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;

      const response = await productsAPI.getAll(params);
      const data = response.data;

      setProducts(data.products || data.data || []);
      setPagination((prev) => ({
        ...prev,
        total: data.total || data.pagination?.total || 0,
        totalPages: data.totalPages || data.pagination?.totalPages || 1,
      }));
    } catch (error) {
      toast.error("Failed to load products");
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Debounced search handler
  const handleSearch = useCallback(
    (value) => {
      setFilters((prev) => ({ ...prev, search: value }));
      setPagination((prev) => ({ ...prev, page: 1 }));

      // Update URL
      const newParams = new URLSearchParams(searchParams);
      if (value) {
        newParams.set("q", value);
      } else {
        newParams.delete("q");
      }
      setSearchParams(newParams);
    },
    [searchParams, setSearchParams]
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(debounce(handleSearch, 300), [
    handleSearch,
  ]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setFilters((prev) => ({ ...prev, search: value }));
    debouncedSearch(value);
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));

    // Update URL
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== "All Categories") {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleSortChange = (value) => {
    const [sortBy, sortOrder] = value.split(":");
    setFilters((prev) => ({ ...prev, sortBy, sortOrder }));

    // Update URL
    const newParams = new URLSearchParams(searchParams);
    newParams.set("sortBy", sortBy);
    newParams.set("sortOrder", sortOrder);
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      category: "",
      minPrice: "",
      maxPrice: "",
      sortBy: "createdAt",
      sortOrder: "desc",
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
    setSearchParams({});
  };

  const hasActiveFilters =
    filters.search ||
    (filters.category && filters.category !== "All Categories") ||
    filters.minPrice ||
    filters.maxPrice;

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-primary-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="page-title mb-2">Products</h1>
          <p className="page-subtitle">
            Browse our collection and negotiate your best price
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={filters.search}
                onChange={handleSearchChange}
                className="input-field pl-12"
              />
              {filters.search && (
                <button
                  onClick={() => handleFilterChange("search", "")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-surface-400 
                           hover:text-primary-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Category dropdown */}
          <div className="relative w-full lg:w-48">
            <select
              value={filters.category || "All Categories"}
              onChange={(e) => handleFilterChange("category", e.target.value)}
              className="input-field appearance-none pr-10 cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <ChevronDown
              className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 
                                   text-surface-400 pointer-events-none"
            />
          </div>

          {/* Sort dropdown */}
          <div className="relative w-full lg:w-48">
            <select
              value={`${filters.sortBy}:${filters.sortOrder}`}
              onChange={(e) => handleSortChange(e.target.value)}
              className="input-field appearance-none pr-10 cursor-pointer"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 
                                   text-surface-400 pointer-events-none"
            />
          </div>

          {/* Filter toggle (mobile) */}
          <Button
            variant="secondary"
            className="lg:hidden"
            icon={SlidersHorizontal}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters
          </Button>

          {/* View mode toggle */}
          <div className="hidden lg:flex items-center gap-1 p-1 bg-surface-100 dark:bg-primary-800 rounded-xl">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "p-2 rounded-lg transition-colors",
                viewMode === "grid"
                  ? "bg-white dark:bg-primary-700 text-accent-500 shadow-sm"
                  : "text-surface-500 hover:text-primary-700"
              )}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "p-2 rounded-lg transition-colors",
                viewMode === "list"
                  ? "bg-white dark:bg-primary-700 text-accent-500 shadow-sm"
                  : "text-surface-500 hover:text-primary-700"
              )}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Filters Panel */}
        {showFilters && (
          <Card className="lg:hidden mb-6 animate-fade-in-down" padding="md">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                  Price Range
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={(e) =>
                      handleFilterChange("minPrice", e.target.value)
                    }
                    className="input-field"
                  />
                  <span className="text-surface-400">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={(e) =>
                      handleFilterChange("maxPrice", e.target.value)
                    }
                    className="input-field"
                  />
                </div>
              </div>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  onClick={clearFilters}
                  className="w-full"
                >
                  Clear All Filters
                </Button>
              )}
            </div>
          </Card>
        )}

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-sm text-surface-500">Active filters:</span>

            {filters.search && (
              <span className="badge badge-info flex items-center gap-1">
                Search: {filters.search}
                <button
                  onClick={() => handleFilterChange("search", "")}
                  className="ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {filters.category && filters.category !== "All Categories" && (
              <span className="badge badge-info flex items-center gap-1">
                {filters.category}
                <button
                  onClick={() => handleFilterChange("category", "")}
                  className="ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {(filters.minPrice || filters.maxPrice) && (
              <span className="badge badge-info flex items-center gap-1">
                ${filters.minPrice || "0"} - ${filters.maxPrice || "∞"}
                <button
                  onClick={() => {
                    handleFilterChange("minPrice", "");
                    handleFilterChange("maxPrice", "");
                  }}
                  className="ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            <button
              onClick={clearFilters}
              className="text-sm text-accent-600 dark:text-accent-400 hover:underline"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results count */}
        {!loading && (
          <p className="text-sm text-surface-500 mb-6">
            {pagination.total === 0
              ? "No products found"
              : `Showing ${products.length} of ${pagination.total} products`}
          </p>
        )}

        {/* Products Grid/List */}
        {loading ? (
          <div
            className={cn(
              "grid gap-6",
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            )}
          >
            {[...Array(8)].map((_, i) => (
              <SkeletonProductCard key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products found"
            description="Try adjusting your search or filter criteria"
            action={hasActiveFilters ? clearFilters : undefined}
            actionLabel="Clear Filters"
          />
        ) : (
          <div
            className={cn(
              "grid gap-6",
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            )}
          >
            {products.map((product, index) => (
              <ProductCard
                key={product.id || product._id || `product-${index}`}
                product={product}
                viewMode={viewMode}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="mt-8">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              itemsPerPage={pagination.limit}
              onPageChange={(page) =>
                setPagination((prev) => ({ ...prev, page }))
              }
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
