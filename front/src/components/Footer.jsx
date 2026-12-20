import { Link } from "react-router";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="logo logo-sm">
              <span className="logo-mark">ک</span>
              <span className="logo-name">فروشگاه کتاب</span>
            </Link>
            <p>
              فروشگاه کتاب آنلاین با هزاران عنوان کتاب فارسی و ترجمه‌شده.
              جستجو، فیلتر و خرید آسان کتاب‌های مورد علاقه‌تان.
            </p>
          </div>

          <nav className="footer-nav">
            <Link to="/">خانه</Link>
            <Link to="/books">کتاب‌ها</Link>
            <Link to="/favorites">علاقه‌مندی‌ها</Link>
            <Link to="/cart">سبد خرید</Link>
          </nav>
        </div>

        <div className="footer-bottom">
          <div className="footer-copy">
            © {new Date().toLocaleDateString("fa-IR", { year: "numeric" })} فروشگاه کتاب — تمامی حقوق محفوظ است.
          </div>
        </div>
      </div>
    </footer>
  );
}