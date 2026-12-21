import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import BookCard from "../components/BookCard";
import useGetData from "../hooks/useGetData";
import { getBookDetail, getBooksRelate } from "../services/api";
import { formatNumber, formatPrice } from "../utils";
import {  addToCart,  increaseToCart,  decreaseFromCart,  selectCartItems,} from "../redux/cartSlice";
import {  toggleWishList,  selectWishListItems,} from "../redux/wishListSlice";

export default function Book(){
    const { id } = useParams();
    const {data:bookDetailResponse,loading :bookDetailLoading , error : bookDetailError}=useGetData(()=>getBookDetail(id) ,[id])
    const book =bookDetailResponse?.data;
    const {data:bookRalateResponse , loading : bookRelateLoading , error : bookRaleteError}=useGetData(()=>getBooksRelate(id),[id])
    const bookRelate = bookRalateResponse?.data;
   

    const dispatch = useDispatch();
    const cartItems = useSelector(selectCartItems);
    const cartItem = cartItems.find((item)=> book?.id === item.id)
    const wishItems = useSelector(selectWishListItems);
     const wishItem = wishItems.find((item)=>book?.id===item.id)
 
    if (bookDetailLoading) {
    return (
      <div className="container">
        <div className="detail">
          <div className="detail-top">
            <div className="detail-cover cover"/>
            <div className="detail-info">
              <div className="sk-bar" />
              <div className="sk-bar sk-bar-sm" />
              <div className="sk-bar" />
              <div className="sk-block" />
            </div>
          </div>
        </div>
      </div>
    );
  }
    if (bookDetailError) {
    return (
      <div className="container">
        <div className="not-found">
          <div className="not-found-code">۴۰۴</div>
          <div className="not-found-title">کتاب پیدا نشد</div>
          <div className="not-found-text">
            کتابی با این شناسه وجود ندارد یا حذف شده است.
          </div>
          <Link to="/books" className="btn-primary not-found-btn" >
            بازگشت به لیست کتاب‌ها
          </Link>
        </div>
      </div>
    );
  }
    return(
        <div className="container">
              <div className="detail">
              
                <nav className="breadcrumb">
                  <Link to="/">خانه</Link>
                  <span>/</span>
                  <Link to="/books">کتاب‌ها</Link>
                  {book.category && (
                    <>
                      <span>/</span>
                      <Link to={`/categories/${book.category.slug}`}>
                        {book.category.name}
                      </Link>
                    </>
                  )}
                  <span>/</span>
                  <span className="crumb-current">{book.title}</span>
                </nav>
        
                <div className="detail-top">
              
                  <div className="detail-cover cover">
                    {book.coverUrl ? (
                      <img
                        className="cover-img"
                        src={book.coverUrl}
                        alt={book.title}
                      />
                    ) : (
                      "بدون تصویر"
                    )}
                  </div>
        
                
                  <div className="detail-info">
                    <div className="detail-head">
                      <h1 className="detail-title">{book.title}</h1>
                      <div className="detail-byline">
                        {book.authors?.length > 0 && (
                          <>نویسنده: {book.authors.join("، ")}</>
                        )}
                        {book.translators?.length > 0 && (
                          <>
                            <span className="sep">|</span>
                            مترجم: {book.translators.join("، ")}
                          </>
                        )}
                        <span className="sep">|</span>
                        ناشر: {book.publisher}
                      </div>
                      <div className="detail-rating">
                        <span className="star">★</span>
                        <span>{formatNumber(book.rating)}</span>
                        <span className="sep">|</span>
                        <span>{formatNumber(book.ratingCount)} رأی</span>
                        <span className="sep">|</span>
                        <span>{formatNumber(book.salesCount)} فروش</span>
                      </div>
                    </div>
        
                    {/* باکس خرید */}
                    <div className="purchase panel">
                      <div className="price-row">
                        <div className="price-group">
                          {book.discountPercent > 0 && (
                            <div className="price-line">
                              <span className="detail-old">
                                {formatPrice(book.price)}
                              </span>
                              <span className="badge badge-discount">
                                {formatNumber(book.discountPercent)}%
                              </span>
                            </div>
                          )}
                          <div className="detail-price">
                            {formatPrice(book.finalPrice)}
                          </div>
                        </div>
                        <div className="stock-text">
                          {book.inStock
                            ? `${formatNumber(book.stock)} عدد در انبار موجود است`
                            : "ناموجود"}
                        </div>
                      </div>
        
                      <div className="actions-row">
                        <div className="qty-stepper">
                        <button
                            className="qty-btn"
                            disabled={cartItem ? cartItem.quantity >= book.stock : false}
                            onClick={() => dispatch(increaseToCart(book.id))}
                        >
                            +
                        </button>
                        <span className="qty-value">
                            {cartItem ? formatNumber(cartItem.quantity) : "۱"}
                        </span>
                        <button
                            className="qty-btn"
                            disabled={cartItem ? cartItem.quantity <= 1 : true}
                            onClick={() => dispatch(decreaseFromCart(book.id))}
                        >
                            −
                        </button>
                        </div>
                        <button
                          className={
                            book.inStock
                              ? "btn-primary btn-lg detail-add"
                              : "btn-disabled btn-lg detail-add"
                          }
                          disabled={!book.inStock}
                          onClick={() => dispatch(addToCart(book))}
                        >
                          {book.inStock ? "افزودن به سبد خرید" : "ناموجود"}
                        </button>
        
                        <button
                          className={`detail-fav ${wishItem ? "is-fav" : ""}`}
                          onClick={() => dispatch(toggleWishList(book))}
                          aria-label="افزودن به علاقه‌مندی‌ها"
                        >
                          {wishItem ? "❤️" : "🩶"}
                        </button>
                      </div>
        
                      {cartItem && (
                        <div className="in-cart-note">
                          این کتاب در سبد خرید شما موجود است (
                          {formatNumber(cartItem.quantity)} عدد) —{" "}
                          <Link to="/cart" className="in-cart-link">
                            مشاهده سبد
                          </Link>
                        </div>
                      )}
                    </div>
        
                    {/* مشخصات */}
                    <div className="specs panel">
                      <div className="spec-label">شابک</div>
                      <div className="spec-value">{book.isbn}</div>
        
                      <div className="spec-label">تعداد صفحه</div>
                      <div className="spec-value">{formatNumber(book.pages)}</div>
        
                      <div className="spec-label">نوع جلد</div>
                      <div className="spec-value">{book.coverType}</div>
        
                      <div className="spec-label">سال انتشار</div>
                      <div className="spec-value">{formatNumber(book.publishYear)}</div>
        
                      <div className="spec-label">دسته‌بندی</div>
                      <div className="spec-value">
                        {book.category ? (
                          <Link to={`/categories/${book.category.slug}`}>
                            {book.category.name}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </div>
        
                      {book.translators?.length > 0 && (
                        <>
                          <div className="spec-label">مترجم</div>
                          <div className="spec-value">
                            {book.translators.join("، ")}
                          </div>
                        </>
                      )}
        
                      <div className="spec-label">نوع کتاب</div>
                      <div className="spec-value">
                        {book.isTranslated ? "ترجمه" : "تألیف"}
                      </div>
        
                      {book.tags?.length > 0 && (
                        <>
                          <div className="spec-label">برچسب‌ها</div>
                          <div className="spec-value">{book.tags.join("، ")}</div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
        
               
                {book.description && (
                  <div className="about">
                    <h2 className="section-title">درباره‌ی کتاب</h2>
                    <p className="about-text">{book.description}</p>
                  </div>
                )}
        
                
                <div className="section">
                  <div className="section-head">
                    <h2 className="section-title">کتاب‌های مشابه</h2>
                  </div>
        
                  {bookRelateLoading ? (
                    <div className="book-grid">
                      {Array.from({ length: 4 }).map((_, i) => (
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
                  ) : bookRaleteError ? (
                    <div className="msg-error">{bookRaleteError}</div>
                  ) : bookRelate?.length === 0 ? (
                    <div className="empty-text">کتاب مشابهی پیدا نشد.</div>
                  ) : (
                    <div className="book-grid">
                      {bookRelate?.map((b) => (
                        <BookCard book={b} key={b.id} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
    )
}