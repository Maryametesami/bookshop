import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCart,
  decreaseFromCart,
  increaseToCart,
  removeFromCart,
  selectCartItems,
} from "../redux/cartSlice";
import { handleDiscount } from "../services/api";
import { formatNumber, formatPrice } from "../utils";

export default function CartPage() {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);


  const [codeInput, setCodeInput] = useState("");
  const [appliedCode, setAppliedCode] = useState(null);
  const [discountResult, setDiscountResult] = useState(null);
  const [discountError, setDiscountError] = useState(null);
  const [applying, setApplying] = useState(false);

  
  const totals = useMemo(() => {
    let originalTotal = 0; 
    let finalTotal = 0;
    let bookDiscount = 0;

    cartItems.forEach((item) => {
      const qty = item.quantity;
      originalTotal += item.price * qty;
      finalTotal += item.finalPrice * qty;
      bookDiscount += (item.price - item.finalPrice) * qty;
    });

    return { originalTotal, finalTotal, bookDiscount };
  }, [cartItems]);

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);


  const applyCode = async (code, totalPrice) => {
    setApplying(true);
    setDiscountError(null);
    try {
      const res = await handleDiscount(code, totalPrice);
      setDiscountResult(res.data);
      setAppliedCode(code);
    } catch (err) {
      setDiscountResult(null);
      setAppliedCode(null);
      setDiscountError(err.message || "کد تخفیف نامعتبر است");
    } finally {
      setApplying(false);
    }
  };


  const handleApplyClick = (e) => {
    e.preventDefault();
    const code = codeInput.trim();
    if (!code) return;
    if (totals.finalTotal <= 0) return;
    applyCode(code, totals.finalTotal);
  };

 
  const handleRemoveCode = () => {
    setAppliedCode(null);
    setDiscountResult(null);
    setDiscountError(null);
    setCodeInput("");
  };

 
  const cartSignature = cartItems
    .map((i) => `${i.id}:${i.quantity}`)
    .join("|");

  const isFirstRun = useRef(true);
  useEffect(() => {
    // بار اول اجرا نکن (چون خود applyCode اون رو ست کرده)
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    if (!appliedCode) return;
    if (totals.finalTotal <= 0) {
   
      setAppliedCode(null);
      setDiscountResult(null);
      return;
    }
    applyCode(appliedCode, totals.finalTotal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartSignature]);


  useEffect(() => {
    if (cartItems.length === 0) {
      setAppliedCode(null);
      setDiscountResult(null);
      setDiscountError(null);
    }
  }, [cartItems.length]);

  
  const codeDiscountAmount = discountResult?.discountAmount || 0;
  const payable = discountResult
    ? discountResult.finalPrice
    : Math.max(totals.finalTotal, 0);


  if (cartItems.length === 0) {
    return (
      <div className="container">
        <div className="cart-page">
          <h1 className="page-title">سبد خرید</h1>
          <div className="panel empty-state empty-state-lg">
            <div className="empty-title">سبد خرید شما خالی است</div>
            <div className="empty-text">
              هنوز کتابی به سبد خرید اضافه نکرده‌اید.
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
      <div className="cart-page">
        <h1 className="page-title">سبد خرید</h1>

        <div className="cart-layout">
          
          <div className="cart-items panel">
            <div className="cart-head">
              <span className="cart-head-count">
                {formatNumber(totalCount)} کتاب در سبد
              </span>
              <button
                type="button"
                className="btn-text-danger"
                onClick={() => dispatch(clearCart())}
              >
                خالی کردن سبد
              </button>
            </div>

            {cartItems.map((item) => (
              <div className="list-row" key={item.id}>
                <Link to={`/books/${item.id}`} className="thumb">
                  {item.coverUrl ? (
                    <img
                      className="cover-thumb cover-img"
                      src={item.coverUrl}
                      alt={item.title}
                    />
                  ) : (
                    <div className="cover-thumb cover" />
                  )}
                </Link>

                <div className="row-info row-info-cart">
                  <Link to={`/books/${item.id}`} className="row-title">
                    {item.title}
                  </Link>
                  <span className="row-author">
                    {item.authors?.join("، ")}
                  </span>
                  <div className="row-prices">
                    {item.discountPercent > 0 ? (
                      <>
                        <span className="row-old">
                          {formatPrice(item.price)}
                        </span>
                        <span className="row-price">
                          {formatPrice(item.finalPrice)}
                        </span>
                      </>
                    ) : (
                      <span className="row-price">
                        {formatPrice(item.price)}
                      </span>
                    )}
                  </div>
                  <span className="row-unit">
                    قیمت واحد: {formatPrice(item.finalPrice)}
                  </span>
                </div>

               
                <div className="cart-stepper">
                  <button
                    className="cart-step-btn"
                    disabled={item.quantity >= item.stock}
                    onClick={() => dispatch(increaseToCart(item.id))}
                  >
                    +
                  </button>
                  <span className="cart-qty">
                    {formatNumber(item.quantity)}
                  </span>
                  <button
                    className="cart-step-btn"
                    onClick={() => dispatch(decreaseFromCart(item.id))}
                  >
                    −
                  </button>
                </div>

                {/* جمع ردیف */}
                <div className="row-total">
                  <span className="row-price-lg">
                    {formatPrice(item.finalPrice * item.quantity)}
                  </span>
                  <button
                    type="button"
                    className="row-remove"
                    onClick={() => dispatch(removeFromCart(item.id))}
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>

          
          <aside className="summary panel">
            <div className="sum-row">
              <span className="sum-label">جمع کل</span>
              <span>{formatPrice(totals.originalTotal)}</span>
            </div>

            <div className="sum-row">
              <span className="sum-label">تخفیف کتاب‌ها</span>
              <span className="neg">
                {totals.bookDiscount > 0
                  ? `− ${formatPrice(totals.bookDiscount)}`
                  : formatPrice(0)}
              </span>
            </div>

            <div className="sum-row">
              <span className="sum-label">مبلغ قابل پرداخت (بدون کد)</span>
              <span>{formatPrice(totals.finalTotal)}</span>
            </div>

          
            <div className="code-block">
              <span className="code-label">کد تخفیف</span>

              {appliedCode && discountResult ? (
                <>
                  <div className="code-applied">
                    <span className="code-text">{appliedCode}</span>
                    <button
                      type="button"
                      className="btn-text-danger"
                      onClick={handleRemoveCode}
                    >
                      حذف کد
                    </button>
                  </div>
                  <span className="msg-success">
                    {discountResult.message || "کد تخفیف اعمال شد"}
                  </span>
                </>
              ) : (
                <form className="code-row" onSubmit={handleApplyClick}>
                  <input
                    type="text"
                    className="input code-input"
                    placeholder="کد تخفیف را وارد کنید"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="code-apply"
                    disabled={applying || !codeInput.trim()}
                  >
                    {applying ? "..." : "اعمال"}
                  </button>
                </form>
              )}

              {discountError && (
                <span className="msg-error">{discountError}</span>
              )}

              {!appliedCode && !discountError && (
                <span className="code-hint">
                  کد تخفیف را وارد کرده و دکمه‌ی اعمال را بزنید.
                </span>
              )}
            </div>

          
            <div className="totals">
              <div className="sum-row">
                <span className="sum-label">تخفیف کد</span>
                <span className="neg">
                  {codeDiscountAmount > 0
                    ? `− ${formatPrice(codeDiscountAmount)}`
                    : formatPrice(0)}
                </span>
              </div>

              <div className="sum-row sum-pay">
                <span>مبلغ قابل پرداخت</span>
                <span className="sum-pay-value">{formatPrice(payable)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}