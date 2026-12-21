import { Link, useParams, useSearchParams } from "react-router";
import BookCard from "../components/BookCard";
import useGetData from "../hooks/useGetData";
import { getBooks, getCategories, getFilters } from "../services/api";
import { formatNumber } from "../utils";

export default function CategoriesPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // خواندن پارامترها از URL
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page") || 1);

  // به‌روزرسانی پارامترهای URL (یکدست با BooksPage)
  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    // با تغییر فیلتر (sort)، برگرد به صفحه ۱
    if (key !== "page") next.delete("page");
    setSearchParams(next, { replace: true });
  };

  // رفتن به صفحه (بدون حذف page)
  const goToPage = (p) => {
    if (p < 1) return;
    if (meta && p > meta.totalPages) return;
    const next = new URLSearchParams(searchParams);
    if (p === 1) {
      next.delete("page");
    } else {
      next.set("page", String(p));
    }
    setSearchParams(next, { replace: true });
  };

  // گرفتن اسم دسته از روی slug
  const {
    data: categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useGetData(() => getCategories(), []);

  const category = categories?.data?.find((c) => c.slug === slug);

  // گرفتن گزینه‌های مرتب‌سازی از سرور (یکدست با BooksPage)
  const { data: filters, loading: filtersLoading } = useGetData(
    () => getFilters(),
    []
  );

  // گرفتن کتاب‌های این دسته
  const queryParams = {
    category: slug,
    sort,
    page,
    limit: 12,
  };

  const {
    data: books,
    loading,
    error,
  } = useGetData(() => getBooks(queryParams), [JSON.stringify(queryParams)]);

  const meta = books?.meta;

  // اگه دسته‌بندی پیدا نشد
  const categoryNotFound = !categoriesLoading && categories && !category;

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

        {categoryNotFound ? (
          <div className="empty-state">
            <div className="empty-title">دسته‌بندی پیدا نشد</div>
            <div className="empty-text">
              دسته‌بندی مورد نظر وجود ندارد یا حذف شده است.
            </div>
            <Link to="/books" className="btn-secondary empty-btn">
              مشاهده همه‌ی کتاب‌ها
            </Link>
          </div>
        ) : (
          <>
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
                  onChange={(e) =>
                    updateFilter("sort", e.target.value)
                  }
                >
                  {filtersLoading ? (
                    <option>در حال بارگذاری...</option>
                  ) : (
                    filters?.data?.sortOptions?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))
                  )}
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
                <div className="empty-title">
                  خطا در دریافت کتاب‌ها
                </div>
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
          </>
        )}
      </div>
    </div>
  );
}