import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="container">
      <div className="not-found">
        <div className="not-found-code">۴۰۴</div>
        <div className="not-found-title">صفحه پیدا نشد</div>
        <div className="not-found-text">
          صفحه‌ای که به دنبال آن هستید وجود ندارد یا جابه‌جا شده است.
        </div>
        <Link to="/" className="btn-primary not-found-btn">
          بازگشت به صفحه‌ی اصلی
        </Link>
      </div>
    </div>
  );
}