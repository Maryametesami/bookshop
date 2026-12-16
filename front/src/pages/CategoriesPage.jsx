import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import BookCard from "../components/BookCard";
import useGetData from "../hooks/useGetData";
import { getBooks, getCategories } from "../services/api";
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

export default function CategoriesPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page") || 1);


  const {
    data: categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useGetData(() => getCategories(), []);

  const category = categories?.data?.find((c) => c.slug === slug);

  const queryParams = useMemo(
    () => ({
      category: slug,
      sort,
      page,
      limit: 12,
    }),
    [slug, sort, page]
  );

  const {
    data: books,
    loading,
    error,
  } = useGetData(() => getBooks(queryParams), [JSON.stringify(queryParams)]);

  const meta = books?.meta;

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

  const goToPage = (newPage) => {
    if (newPage < 1) return;
    if (meta && newPage > meta.totalPages) return;
    updateParams(
      { page: newPage === 1 ? undefined : newPage },
      { resetPage: false }
    );
  };

  return (
    <div className="container">
      <div className="category-page">
        {/* بردکرامب */}
        <nav className="breadcrumb">
          <Link to="/">خانه</Link>
          <span>/</span>
          <Link to="/books">کتاب‌ها</Link>
          <span>/</span>
          <span className="crumb-current">
            {category ? category.name : slug}
          </span>
        </nav>

        <div className="toolbar">
          <div>
            <h1 className="page-title">
              {categoriesLoading
                ? "در حال بارگذاری..."
                : category
                ? category.name
                : "دسته‌بندی"}
            </h1>
            {category && (
              <span className="page-count">
                {formatNumber(category.bookCount)} کتاب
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

        {categoriesError && (
          <div className="empty-state">
            <div className="msg-error">{categoriesError}</div>
          </div>
        )}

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
              در این دسته‌بندی کتابی وجود ندارد.
            </div>
            <Link to="/books" className="btn-secondary empty-btn">
              مشاهده همه‌ی کتاب‌ها
            </Link>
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
      </div>
    </div>
  );
}