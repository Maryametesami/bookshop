import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import {
  selectWishListItems,
  toggleWishList,
} from "../redux/wishListSlice";
import { addToCart, selectCartItems } from "../redux/cartSlice";
import { formatNumber, formatPrice } from "../utils";

export default function FavoritesPage() {
  const dispatch = useDispatch();
  const wishItems = useSelector(selectWishListItems);
  const cartItems = useSelector(selectCartItems);

  const isInCart = (id) => cartItems.some((item) => item.id === id);

  const handleMoveToCart = (book) => {
    if (!book.inStock) return;
   
    if (!isInCart(book.id)) {
      dispatch(addToCart(book));
    }

    dispatch(toggleWishList(book));
  };


  if (wishItems.length === 0) {
    return (
      <div className="container">
        <div className="page-narrow">
          <h1 className="page-title">علاقه‌مندی‌ها</h1>
          <div className="panel empty-state empty-state-lg">
            <div className="empty-title">لیست علاقه‌مندی‌ها خالی است</div>
            <div className="empty-text">
              کتاب‌هایی که دوست دارید را با دکمه‌ی قلب ذخیره کنید تا اینجا
              نمایش داده شوند.
            </div>
            <Link to="/books" className="btn-primary empty-btn">
              مشاهده‌ی کتاب‌ها
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-narrow">
        <div className="toolbar">
          <h1 className="page-title">علاقه‌مندی‌ها</h1>
          <span className="page-count">
            {formatNumber(wishItems.length)} کتاب
          </span>
        </div>

        <div className="panel">
          {wishItems.map((book) => (
            <div className="list-row" key={book.id}>
              <Link to={`/books/${book.id}`} className="thumb">
                {book.coverUrl ? (
                  <img
                    className="cover-thumb cover-img"
                    src={book.coverUrl}
                    alt={book.title}
                  />
                ) : (
                  <div className="cover-thumb cover" />
                )}
              </Link>

              <div className="row-info">
                <Link to={`/books/${book.id}`} className="row-title">
                  {book.title}
                </Link>
                <span className="row-author">
                  {book.authors?.join("، ")}
                </span>
                <div className="row-prices">
                  {book.discountPercent > 0 ? (
                    <>
                      <span className="row-old">
                        {formatPrice(book.price)}
                      </span>
                      <span className="row-price">
                        {formatPrice(book.finalPrice)}
                      </span>
                    </>
                  ) : (
                    <span className="row-price">
                      {formatPrice(book.price)}
                    </span>
                  )}
                </div>
                {!book.inStock && (
                  <span className="msg-error">ناموجود</span>
                )}
              </div>

              <div className="row-actions">
                <button
                  type="button"
                  className={
                    book.inStock
                      ? "btn-primary btn-sm"
                      : "btn-disabled btn-sm"
                  }
                  disabled={!book.inStock}
                  onClick={() => handleMoveToCart(book)}
                >
                  {isInCart(book.id) ? "در سبد خرید" : "انتقال به سبد"}
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => dispatch(toggleWishList(book))}
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}