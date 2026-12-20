import {useState,useRef,useEffect} from "react"
import { Link } from "react-router";
import { useDispatch , useSelector } from "react-redux";
import { increaseToCart,removeFromCart,decreaseFromCart,selectTotalCartPrice, selectCartItems,selectTotalCartCount,clearCart } from "../redux/cartSlice";
import { formatNumber, formatPrice } from "../utils";
import { handleDiscount } from "../services/api";
export default function Cart(){
    const dispatch = useDispatch()
    const cartItems = useSelector(selectCartItems)
    const totalCartCount = useSelector(selectTotalCartCount)
    const totalCartPrice = useSelector(selectTotalCartPrice)
    const totalDiscount = cartItems.reduce((sum,item)=>sum+(item.price - item.finalPrice) * item.quantity,0)

    const [codeInput, setCodeInput] = useState("");      
    const [appliedCode, setAppliedCode] = useState(null); 
    const [discountResult, setDiscountResult] = useState(null); 
    const [discountError, setDiscountError] = useState(null);   
    const [applying, setApplying] = useState(false);    
    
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
    applyCode(code, totalCartPrice);  
    };
    const cartSignature = cartItems
    .map((i) => `${i.id}:${i.quantity}`)
    .join("|");

    const isFirstRun = useRef(true);
    useEffect(() => {
    if (isFirstRun.current) {
        isFirstRun.current = false;
        return;
    }
    if (!appliedCode) return;
    if (totalCartPrice <= 0) {
        setAppliedCode(null);
        setDiscountResult(null);
        return;
    }
    applyCode(appliedCode, totalCartPrice);
   
    }, [cartSignature]);
    const handleRemoveCode = () => {
    setAppliedCode(null);
    setDiscountResult(null);
    setDiscountError(null);
    setCodeInput("");
    };
    const payable = discountResult
    ? discountResult.finalPrice
    : totalCartPrice;

    const codeDiscount = discountResult?.discountAmount || 0;

    if(totalCartCount === 0) {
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
            
        )
    }
    return(
        <div className="container">
            <div className="cart-page">
                <h1 className="page-title">سبد خرید</h1>
                <div className="cart-layout">
                    <div className="cart-items panel">
                        <div className="cart-head">
                          <span className="cart-head-count">
                            {formatNumber(totalCartCount)} کتاب در سبد
                        </span>
                         <button type="button" className="btn-text-danger" onClick={() => dispatch(clearCart())} >
                             خالی کردن سبد
                        </button>
                    </div>
                    {cartItems.map((book)=>(
                        <div className="list-row" key={book.id}>
                            <Link  to={`/books/${book.id}`} className="thumb">
                                <img className="cover-thumb cover-img" src={book.coverUrl} alt={book.title} />

                            </Link>
                            <div className="row-info row-info-cart">
                                <Link to={`/books/${book.id}`} className="row-title">
                                    {book.title}
                                </Link>
                                 <span className="row-author">
                                    {book.authors.join("، ")}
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
                                 <span className="row-unit">
                                    قیمت واحد: {formatPrice(book.finalPrice)}
                                </span>
                            </div>
                            <div className="cart-stepper">
                                 <button  className="step-btn"  onClick={()=>dispatch(increaseToCart(book.id))}>+</button><span className="step-label">{book.quantity}</span><button className="step-btn"  onClick={()=>dispatch(decreaseFromCart(book.id))}>-</button>
                                
                               
                            </div>
                             <div className="row-total">
                                <span className="row-price-lg">
                                     {formatPrice(book.finalPrice*book.quantity)}
                                </span>
                                    
                                 
                                 <button type="button" className="row-remove" onClick={()=>dispatch(removeFromCart(book.id))}>حذف</button>
                            </div>
                        </div>
                        
                    ))}
                        
                    </div>
                    <div className="summary panel">
                        <div className="sum-row">
                            <span className="sum-label">جمع کل</span>
                            <span className="row-price-lg">{formatPrice(totalCartPrice)}</span>
                        </div>
                        <div className="sum-row">
                            <span className="sum-label">تخفیف کتاب‌ها</span>
                            <span className="neg">
                            {formatPrice(totalDiscount)}
                            </span>
                        </div>
                         <div className="sum-row">
                            <span className="sum-label">مبلغ قابل پرداخت</span>
                            {formatPrice(totalCartPrice)}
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

                        {discountError && <span className="msg-error">{discountError}</span>}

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
                            {codeDiscount > 0 ? `− ${formatPrice(codeDiscount)}` : formatPrice(0)}
                            </span>
                        </div>
                        <div className="sum-row sum-pay">
                            <span>مبلغ قابل پرداخت</span>
                            <span className="sum-pay-value">{formatPrice(payable)}</span>
                        </div>
                        </div>
                        

                    </div>
                    
                </div>
             </div>

        </div>
    
    )

}