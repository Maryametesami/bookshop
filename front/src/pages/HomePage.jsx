import BookCard from "../components/BookCard";
import useGetData from "../hooks/useGetData";
import { getBooks, getCategories } from "../services/api";
import { Link } from "react-router";

export default function HomePage() {
  const {
    data: bestSellBooks,
    loading: bestSellBooksLoading,
    error: bestSellBooksError,
  } = useGetData(() => getBooks({ sort: "bestselling", limit: 8 }), []);

  const {
    data: latestBooks,
    loading: latestBooksLoading,
    error: latestBooksError,
  } = useGetData(() => getBooks({ sort: "newest", limit: 8 }), []);

  const {
    data: hasDiscountBooks,
    loading: hasDiscountLoading,
    error: hasDiscountError,
  } = useGetData(() => getBooks({ hasDiscount: true, limit: 8 }), []);

  const {
    data: categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useGetData(() => getCategories(), []);

  return (
    <div className="container">
      <div className="section">
        <div className="section-head">
          <h1 className="section-title">پرفروش‌ها</h1>
          <Link to="/books?sort=bestselling" className="see-all-link">
            مشاهده همه
          </Link>
        </div>

        <div className="book-grid">
          {bestSellBooksLoading ? (
            <span className="loading-text">در حال آماده‌سازی...</span>
          ) : bestSellBooksError ? (
            <span className="error-text">{bestSellBooksError}</span>
          ) : (
            bestSellBooks?.data?.map((book) => (
              <BookCard book={book} key={book.id} />
            ))
          )}
        </div>
      </div>

      <div className="section">
        <div className="section-head">
          <h1 className="section-title">تازه‌ها</h1>
          <Link to="/books?sort=newest" className="see-all-link">
            مشاهده همه
          </Link>
        </div>
        <div className="book-grid">
          {latestBooksLoading ? (
            <span className="loading-text">در حال آماده‌سازی...</span>
          ) : latestBooksError ? (
            <span className="error-text">{latestBooksError}</span>
          ) : (
            latestBooks?.data?.map((book) => (
              <BookCard book={book} key={book.id} />
            ))
          )}
        </div>
      </div>

      <div className="section">
        <div className="section-head">
          <h1 className="section-title">تخفیف‌دارها</h1>
          <Link to="/books?hasDiscount=true" className="see-all-link">
            مشاهده همه
          </Link>
        </div>

        <div className="book-grid">
          {hasDiscountLoading ? (
            <span className="loading-text">در حال آماده‌سازی...</span>
          ) : hasDiscountError ? (
            <span className="error-text">{hasDiscountError}</span>
          ) : (
            hasDiscountBooks?.data?.map((book) => (
              <BookCard book={book} key={book.id} />
            ))
          )}
        </div>
      </div>

      <div className="section">
        <div className="section-head">
          <h1 className="section-title">دسته‌بندی‌ها</h1>
        </div>

        <div className="cat-grid">
          {categoriesLoading ? (
            <span className="loading-text">در حال آماده‌سازی...</span>
          ) : categoriesError ? (
            <span className="error-text">{categoriesError}</span>
          ) : (
            categories?.data?.map((category) => (
              <Link
                className="cat-tile"
                to={`/categories/${category.slug}`}
                key={category.slug}
              >
                <span className="cat-name">{category.name}</span>
                <span className="cat-count">{category.bookCount} کتاب</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}