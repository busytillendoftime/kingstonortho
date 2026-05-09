import Link from 'next/link';
import { getAllPosts, type Page } from '@/lib/content';

// Faithful port of resources/views/page_templates/blog.blade.php (header section
// + post list + sidebar). The sidebar is intentionally simplified — same look
// but uses the static posts index rather than a live "popular posts" query.

function fmtDate(iso: string | null) {
  if (!iso) return { day: '', month: '', year: '' };
  const d = new Date(iso);
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: d.toLocaleString('en-GB', { month: 'short' }),
    year: String(d.getFullYear()),
  };
}

export default function BlogIndex({ page }: { page: Page }) {
  const posts = getAllPosts();
  return (
    <section className=" inner-sec">
      <div className="container">
        <h1 className="mb-5">{page.name || 'Blog Kingston Orthodontics'}</h1>
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="row" id="simple-pagination">
              {posts.map((p) => {
                const d = fmtDate(p.published_date);
                return (
                  <div className="col-md-6 mb-3 mb-md-4" key={p.id}>
                    <article className="blog">
                      <Link href={p.url} className="img-holder">
                        <img className="img-fluid" src={p.image ? `/storage/${p.image}` : '/design/images/banner_right.png'} alt="" />
                        <div className="date">
                          <span className="day"><i className="fa fa-calendar" aria-hidden="true" /> {d.day}</span>
                          <span className="month">{d.month}</span>
                          <span className="year">{d.year}</span>
                        </div>
                      </Link>
                      <div className="blog_text">
                        <h4><Link href={p.url} rel="bookmark">{p.name}</Link></h4>
                        {p.excerpt && <p>{p.excerpt}</p>}
                        <Link href={p.url} className="btn-style btn-black">
                          Read More <i className="fa fa-angle-right" aria-hidden="true" />
                        </Link>
                        <ul className="blog_social float-right">
                          <li><a href="#"><i className="fa fa-facebook" /></a></li>
                          <li><a href="#"><i className="fa fa-twitter" /></a></li>
                        </ul>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="blog_sidebar">
              <h2 className="title">Popular <strong>Posts</strong></h2>
              {posts.slice(0, 5).map((p) => (
                <div className="blog_left" key={p.id}>
                  <div className="blog_image">
                    <Link href={p.url}>
                      <img className="img-fluid" src={p.image ? `/storage/${p.image}` : '/design/images/banner_right.png'} alt="" />
                    </Link>
                  </div>
                  <div className="blog_text">
                    <h5><Link href={p.url}>{p.name}</Link></h5>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
