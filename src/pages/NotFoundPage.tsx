import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main className="page-shell">
      <section className="empty-state">
        <h1>页面不存在</h1>
        <p>这个链接暂时找不到内容，先回首页继续看作品吧。</p>
        <Link className="button-link" to="/">
          返回首页
        </Link>
      </section>
    </main>
  );
}
