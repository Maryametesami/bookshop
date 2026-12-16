import { Link, NavLink } from "react-router";
import { useSelector } from "react-redux";
import { selectTotalCartCount } from "../redux/cartSlice";
import { selectTotalWishListCount } from "../redux/wishListSlice";

export default function Header() {
  const totalCartCount = useSelector(selectTotalCartCount);
  const totalWishListCount = useSelector(selectTotalWishListCount);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          <span className="logo-mark">ک</span>
          <span className="logo-name">فروشگاه کتاب</span>
        </Link>

        <nav className="nav">
          <NavLink to="/">خانه</NavLink>
          <NavLink to="/books">کتاب‌ها</NavLink>
          <NavLink to="/favorites">علاقه‌مندی‌ها</NavLink>
          <NavLink to="/cart">سبد خرید</NavLink>
        </nav>

        <div className="header-actions">
          <Link to="/cart" className="header-btn">
            🧺
            <span className="pill pill-cart">
              {totalCartCount.toLocaleString("fa-IR")}
            </span>
          </Link>
          <Link to="/favorites" className="header-btn">
            ❤️
            <span className="pill pill-fav">
              {totalWishListCount.toLocaleString("fa-IR")}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}