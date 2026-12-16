import { Link } from "react-router";
import { formatPrice , formatNumber } from "../utils";
import { useDispatch , useSelector } from "react-redux";
import { addToCart, increaseToCart,decreaseFromCart, selectCartItems } from "../redux/cartSlice";
import { toggleWishList,selectWishListItems } from "../redux/wishListSlice";

export default function BookCard({book}){
    const dispatch = useDispatch()
    const cartItems = useSelector(selectCartItems)
    const item = cartItems.find((item)=> book.id === item.id)
    const wishItems = useSelector(selectWishListItems)
    const wishItem = wishItems.find((item)=>book.id===item.id)
   
    if(book.discountPercent > 0){
        if(item){
                return(
        
        <div className="book-card">
            <div className="card-media">
                <Link to={`/books/${book.id}`}>
                <img className="cover-img" src={book.coverUrl} alt={book.title} />
                <button className={`fav-btn ${wishItem ? "is-fav" : ""}`} onClick={(e)=>{
                     e.preventDefault();
                    e.stopPropagation();
                    dispatch(toggleWishList(book))}}> { wishItem ? "❤️" : "🩶" } </button>
              <div className="card-badges">
                 <span className="badge badge-discount ">{formatNumber(book.discountPercent)}%</span>
               
              </div>
              
            </Link>
            </div>
            <div className="card-body">
                             <span className="card-title ">{book.title}</span>
            
            <span className="card-author ">{book.authors.join("، ")}</span>
            <span className="price-old ">{formatPrice(book.price)}</span>
            <span className="price-final">{formatPrice(book.finalPrice)}</span>
            <span className="card-rating">{formatNumber(book.rating)}</span>
            <span className="card-author">{book.inStock? `${formatNumber(book.stock)}کتاب` : "ناموجود"}</span>
            <div className="card-action">
                 <div className="card-stepper">
                     <button  className="step-btn"  onClick={()=>dispatch(increaseToCart(book.id))}>+</button><span className="step-label">{item.quantity}</span><button className="step-btn"  onClick={()=>dispatch(decreaseFromCart(book.id))}>-</button>
            
                 </div>
               

            </div>
            
            </div>
        
       
                            
        </div>
    )

        }else{
                    return(
        
        <div className="book-card">
            <div className="card-media">
                  <Link to={`/books/${book.id}`}>
                <img className="cover-img" src={book.coverUrl} alt={book.title} />
                <button className={`fav-btn ${wishItem ? "is-fav" : ""}`} onClick={(e)=>{
                     e.preventDefault();
                    e.stopPropagation();
                    dispatch(toggleWishList(book))}}> { wishItem ? "❤️" : "🩶" } </button>
                <div className="card-badges">
                     <span className="badge badge-discount ">{formatNumber(book.discountPercent)}%</span>
       
                </div>
               
            </Link>

            </div>
            <div className="card-body">
                     <span className="card-title ">{book.title}</span>
          
            <span className="card-author ">{book.authors.join("، ")}</span>
            <span className="price-old ">{formatPrice(book.price)}</span>
            <span className="price-final">{formatPrice(book.finalPrice)}</span>
            <span className="card-rating">{formatNumber(book.rating)}</span>
            <span className="card-author">{book.inStock? `${formatNumber(book.stock)}کتاب` : "ناموجود"}</span>
            <div className="card-action">
                <button className={book.inStock ? "btn-primary btn-block" : "btn-disabled btn-block"} onClick={()=>dispatch(addToCart(book))} disabled={!book.inStock}> {book.inStock ? "افزودن به سبد خرید" : "ناموجود"}</button>
            
            </div>
           
            </div>
       
           
                            
        </div>
    )

        }

}else{
     if(item){
            return(
         <div className="book-card">
            <div className="card-media">
                <Link to={`/books/${book.id}`}>
                <img className="cover-img" src={book.coverUrl} alt={book.title} />
                <button className={`fav-btn ${wishItem ? "is-fav" : ""}`} onClick={(e)=>{
                     e.preventDefault();
                    e.stopPropagation();
                    dispatch(toggleWishList(book))}}> { wishItem ? "❤️" : "🩶" } </button>
           
            </Link>
            </div>
            <div className="card-body">
                   <span className="card-title ">{book.title}</span>
           
                <span className="card-author ">{book.authors.join("، ")}</span>
                <span className="card-price ">{formatPrice(book.price)}</span>
                <span className="card-rating">{formatNumber(book.rating)}</span>
                <span className="card-author">{book.inStock? `${formatNumber(book.stock)}کتاب` : "ناموجود"}</span>
                <div className="card-action">
                    <div className="card-stepper">
                        <button className="step-btn" onClick={()=>dispatch(increaseToCart(book.id))}>+</button><span className="step-label">{item.quantity}</span><button className="step-btn"  onClick={()=>dispatch(decreaseFromCart(book.id))}>-</button>
            
                    </div>
                      
                </div>
              
            </div>
            
             
                          
        </div>
    )

     }else{
              return(
         <div className="book-card">
            <div className="card-media">
                <Link to={`/books/${book.id}`}>
                <img className="cover-img" src={book.coverUrl} alt={book.title} />
                <button className={`fav-btn ${wishItem ? "is-fav" : ""}`} onClick={(e)=>{
                     e.preventDefault();
                    e.stopPropagation();
                    dispatch(toggleWishList(book))}}> { wishItem ? "❤️" : "🩶" } </button>
            
                </Link>
            </div>
             <div className="card-body">
                  <span className="card-title ">{book.title}</span>
                    <span className="card-author ">{book.authors.join("، ")}</span>
                    <span className="card-price ">{formatPrice(book.price)}</span>
                    <span className="card-rating">{formatNumber(book.rating)}</span>
                    <span className="card-author ">{book.inStock? `${formatNumber(book.stock)}کتاب` : "ناموجود"}</span>
                    <div className="card-action">
                         <button className={book.inStock ? "btn-primary btn-block" : "btn-disabled btn-block"} onClick={()=>dispatch(addToCart(book))} disabled={!book.inStock}> {book.inStock ? "افزودن به سبد خرید" : "ناموجود"}</button>
                    </div>
                      
             </div>
                   
        </div>
    )
     }

}


}