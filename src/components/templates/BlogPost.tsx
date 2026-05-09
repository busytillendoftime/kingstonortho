import Link from 'next/link';
import { getAllPosts, type Post } from '@/lib/content';

function fmtDate(iso: string | null) {
  if (!iso) return { day: '', month: '', year: '' };
  const d = new Date(iso);
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: d.toLocaleString('en-GB', { month: 'short' }),
    year: String(d.getFullYear()),
  };
}

// Faithful port of resources/views/page_templates/single.blade.php
export default function BlogPost({ post }: { post: Post }) {
  const d = fmtDate(post.published_date);
  const recent = getAllPosts().filter((p) => p.id !== post.id).slice(0, 5);

  return (
    <section className="contact-sec p-50 inner-sec blog-cnt">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="row">
              <div className="col-md-12 blog-details">
                {post.image && (
                  <figure className="img-holder img-thumbnail">
                    <img className="img-fluid" src={`/storage/${post.image}`} alt="" />
                  </figure>
                )}
                <div className="date">
                  <div>
                    <span className="day"><i className="fa fa-calendar" aria-hidden="true" /> {d.day}</span>
                    <span className="month">{d.month}</span>
                    <span className="year">{d.year}</span>
                  </div>
                  <ul className="blog_social">
                    <li><a target="_blank" rel="facebook noopener" href="#"><i className="fa fa-facebook" /></a></li>
                    <li><a target="_blank" rel="twitter noopener" href="#"><i className="fa fa-twitter" /></a></li>
                  </ul>
                </div>
                <h1>{post.name}</h1>
                {post.description && (
                  <div dangerouslySetInnerHTML={{ __html: post.description }} />
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="blog_sidebar">
              <h2 className="title">Popular <strong>Posts</strong></h2>
              {recent.map((p) => (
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
