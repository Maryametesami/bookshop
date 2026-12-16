import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import BookCard from "../components/BookCard";
import useGetData from "../hooks/useGetData";
import { getBooks, getFilters } from "../services/api";
import { formatNumber } from "../utils";

const SORT_OPTIONS = [
  { value: "newest", label: "جدیدترین" },
  { value: "oldest", label: "قدیمی‌ترین" },
  { value: "price_asc", label: "ارزان‌ترین" },
  { value: "price_desc", label: "گران‌ترین" },
  { value: "rating", label: "بیشترین امتیاز" },
  { value: "bestselling", label: "پرفروش‌ترین" },
  { value: "title", label: "بر اساس عنوان" },
  { value: "discount", label: "بیشترین تخفیف" },
];

export default function BooksPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get("q") || "";
  const categoryParam = searchParams.get("category") || "";
  const selectedCategories = categoryParam ? categoryParam.split(",") : [];
  const author = searchParams.get("author") || "";
  const publisher = searchParams.get("publisher") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const minRating = searchParams.get("minRating") || "";
  const inStock = searchParams.get("inStock") === "true";
  const hasDiscount = searchParams.get("hasDiscount") === "true";
  const isTranslatedParam = searchParams.get("isTranslated");
  const isTranslated =
    isTranslatedParam === "true"
      ? true
      : isTranslatedParam === "false"
      ? false
      : null;
  const yearFrom = searchParams.get("yearFrom") || "";
  const yearTo = searchParams.get("yearTo") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page") || 1);

  const [searchInput, setSearchInput] = useState(q);
  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  const {
    data: filters,
    loading: filtersLoading,
    error: filtersError,
  } = useGetData(() => getFilters(), []);

  const queryParams = useMemo(() => {
    return {
      q: q || undefined,
      category: selectedCategories.length
        ? selectedCategories.join(",")
        : undefined,
      author: author || undefined,
      publisher: publisher || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      minRating: minRating || undefined,
      inStock: inStock ? true : undefined,
      hasDiscount: hasDiscount ? true : undefined,
      isTranslated: isTranslated === null ? undefined : isTranslated,
      yearFrom: yearFrom || undefined,
      yearTo: yearTo || undefined,
      sort,
      page,
      limit: 12,
    };
  }, [
    q,
    categoryParam,
    author,
    publisher,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    hasDiscount,
    isTranslated,
    yearFrom,
    yearTo,
    sort,
    page,
  ]);

  const {
    data: books,
    loading,
    error,
  } = useGetData(() => getBooks(queryParams), [JSON.stringify(queryParams)]);

  const meta = books?.meta;

  // false رو حذف نمی‌کنیم چون isTranslated=false برای «فقط تألیف» لازمه
  const updateParams = (updates, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    if (resetPage) next.delete("page");
    setSearchParams(next);
  };

  const toggleCategory = (slug) => {
    const next = selectedCategories.includes(slug)
      ? selectedCategories.filter((s) => s !== slug)
      : [...selectedCategories, slug];
    updateParams({ category: next.join(",") });
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams();
    if (sort) next.set("sort", sort);
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ q: searchInput.trim() });
  };

  const goToPage = (newPage) => {
    if (newPage < 1) return;
    if (meta && newPage > meta.totalPages) return;
    updateParams(
      { page: newPage === 1 ? undefined : newPage },
      { resetPage: false }
    );
  };

  const hasActiveFilters =
    q ||
    selectedCategories.length ||
    author ||
    publisher ||
    minPrice ||
    maxPrice ||
    minRating ||
    inStock ||
    hasDiscount ||
    isTranslated !== null ||
    yearFrom ||
    yearTo;

  return (
    <div className="container">
      <div className="list-page">
        
        <aside className="filters panel">
          <div className="filters-top">
            <span className="filters-title">فیلترها</span>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn-text-danger"
                onClick={clearAllFilters}
              >
                حذف همه
              </button>
            )}
          </div>

          {filtersLoading ? (
            <span className="loading-text">در حال آماده‌سازی فیلترها...</span>
          ) : filtersError ? (
            <span className="msg-error">{filtersError}</span>
          ) : (
            filters?.data && (
              <>
                <div className="filter-group">
                  <label className="filter-label">جستجو</label>
                  <form onSubmit={handleSearchSubmit} className="search-form">
                    <input
                      type="text"
                      className="input"
                      placeholder="عنوان، نویسنده یا ناشر..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                    />
                    <button type="submit" className="btn-primary btn-block">
                      جستجو
                    </button>
                  </form>
                </div>

                <div className="filter-group filter-group-tight">
                  <span className="filter-label">دسته‌بندی</span>
                  <div className="filter-list">
                    {filters.data.categories?.map((cat) => (
                      <label key={cat.slug} className="check-row">
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(cat.slug)}
                          onChange={() => toggleCategory(cat.slug)}
                        />
                        <span className="check-grow">{cat.name}</span>
                        <span className="check-count">
                          {formatNumber(cat.bookCount)}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="filter-group">
                  <label className="filter-label">نویسنده</label>
                  <select
                    className="input select"
                    value={author}
                    onChange={(e) => updateParams({ author: e.target.value })}
                  >
                    <option value="">همه</option>
                    {filters.data.authors?.map((a) => (
                      <option key={a.name} value={a.name}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <label className="filter-label">ناشر</label>
                  <select
                    className="input select"
                    value={publisher}
                    onChange={(e) =>
                      updateParams({ publisher: e.target.value })
                    }
                  >
                    <option value="">همه</option>
                    {filters.data.publishers?.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <span className="filter-label">بازه‌ی قیمت</span>
                  <div className="filter-pair">
                    <input
                      type="number"
                      className="input input-num"
                      placeholder="از"
                      value={minPrice}
                      onChange={(e) =>
                        updateParams({ minPrice: e.target.value })
                      }
                    />
                    <input
                      type="number"
                      className="input input-num"
                      placeholder="تا"
                      value={maxPrice}
                      onChange={(e) =>
                        updateParams({ maxPrice: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="filter-group">
                  <label className="filter-label">حداقل امتیاز</label>
                  <select
                    className="input select"
                    value={minRating}
                    onChange={(e) =>
                      updateParams({ minRating: e.target.value })
                    }
                  >
                    <option value="">همه</option>
                    <option value="3">۳ به بالا</option>
                    <option value="4">۴ به بالا</option>
                    <option value="4.5">۴.۵ به بالا</option>
                  </select>
                </div>

                <div className="filter-group">
                  <span className="filter-label">بازه‌ی سال انتشار</span>
                  <div className="filter-pair">
                    <input
                      type="number"
                      className="input input-num"
                      placeholder="از"
                      value={yearFrom}
                      onChange={(e) =>
                        updateParams({ yearFrom: e.target.value })
                      }
                    />
                    <input
                      type="number"
                      className="input input-num"
                      placeholder="تا"
                      value={yearTo}
                      onChange={(e) => updateParams({ yearTo: e.target.value })}
                    />
                  </div>
                </div>

                <div className="filter-group filter-group-tight">
                  <span className="filter-label">ویژگی‌ها</span>
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={inStock}
                      onChange={(e) =>
                        updateParams({
                          inStock: e.target.checked ? true : undefined,
                        })
                      }
                    />
                    <span>فقط موجودها</span>
                  </label>
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={hasDiscount}
                      onChange={(e) =>
                        updateParams({
                          hasDiscount: e.target.checked ? true : undefined,
                        })
                      }
                    />
                    <span>فقط تخفیف‌دارها</span>
                  </label>
                </div>

                <div className="filter-group filter-group-tight">
                  <span className="filter-label">نوع کتاب</span>
                  <label className="check-row">
                    <input
                      type="radio"
                      name="isTranslated"
                      checked={isTranslated === null}
                      onChange={() =>
                        updateParams({ isTranslated: undefined })
                      }
                    />
                    <span>همه</span>
                  </label>
                  <label className="check-row">
                    <input
                      type="radio"
                      name="isTranslated"
                      checked={isTranslated === true}
                      onChange={() => updateParams({ isTranslated: true })}
                    />
                    <span>ترجمه</span>
                  </label>
                  <label className="check-row">
                    <input
                      type="radio"
                      name="isTranslated"
                      checked={isTranslated === false}
                      onChange={() => updateParams({ isTranslated: false })}
                    />
                    <span>تألیف</span>
                  </label>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    className="btn-secondary btn-block"
                    onClick={clearAllFilters}
                  >
                    حذف همه‌ی فیلترها
                  </button>
                )}
              </>
            )
          )}
        </aside>

        {/* محتوای اصلی */}
        <main className="results">
          <div className="toolbar">
            <div>
              <h1 className="page-title">لیست کتاب‌ها</h1>
              {meta && (
                <span className="page-count">
                  {formatNumber(meta.total)} کتاب
                </span>
              )}
            </div>
            <div className="sort">
              <span>مرتب‌سازی:</span>
              <select
                className="input select"
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="book-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div className="panel skeleton-card" key={i}>
                  <div className="sk-cover" />
                  <div className="sk-body">
                    <div className="sk-bar" />
                    <div className="sk-bar sk-bar-sm" />
                    <div className="sk-block" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="empty-state">
              <div className="empty-title">خطا در دریافت کتاب‌ها</div>
              <div className="msg-error">{error}</div>
            </div>
          ) : !books?.data?.length ? (
            <div className="empty-state">
              <div className="empty-title">کتابی پیدا نشد</div>
              <div className="empty-text">
                با این فیلترها کتابی وجود ندارد.
              </div>
              {hasActiveFilters && (
                <button
                  className="btn-secondary empty-btn"
                  onClick={clearAllFilters}
                >
                  حذف فیلترها
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="book-grid">
                {books.data.map((book) => (
                  <BookCard book={book} key={book.id} />
                ))}
              </div>

              {meta && meta.totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="btn-secondary page-btn page-nav"
                    disabled={page <= 1}
                    onClick={() => goToPage(page - 1)}
                  >
                    قبلی
                  </button>

                  {Array.from(
                    { length: meta.totalPages },
                    (_, i) => i + 1
                  ).map((p) =>
                    p === page ? (
                      <span key={p} className="page-current">
                        {formatNumber(p)}
                      </span>
                    ) : (
                      <button
                        key={p}
                        className="btn-secondary page-btn"
                        onClick={() => goToPage(p)}
                      >
                        {formatNumber(p)}
                      </button>
                    )
                  )}

                  <button
                    className="btn-secondary page-btn page-nav"
                    disabled={!meta.hasNextPage}
                    onClick={() => goToPage(page + 1)}
                  >
                    بعدی
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}