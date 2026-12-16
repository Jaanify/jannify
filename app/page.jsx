import Image from "next/image";
import Link from "next/link";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";
import ContactFormPanel from "../components/contact-form-panel";
import { formatArticleDate, resolveBlogImageSrc } from "../lib/blog-utils";
import { getAllSiteContent, getPublishedBlogs } from "../lib/data-service";
import { pageMetadata } from "../lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Jaanify — Bringing Hearts Closer, Together",
  description:
    "Jaanify is a private, trusted space to chat with friends, connect with your Partner and keep the moments that matter. Explore relationship advice and the Journal.",
  path: "/",
  type: "website",
  tags: [
    "Jaanify app",
    "relationship app",
    "chat with friends",
    "couple communication",
    "relationship advice",
  ],
});

function renderFeatureIcon(iconName) {
  switch (iconName) {
    case "link":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1" />
          <path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" />
        </svg>
      );
    case "chat":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.600A8 8 0 1 1 21 12z" />
        </svg>
      );
    case "memories":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <circle cx="9" cy="10" r="1.800" />
          <path d="M21 16l-5-5-8 9" />
        </svg>
      );
    case "birthday":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z" />
          <path d="M4 16c2 1.500 4 1.500 6 0s4-1.500 6 0 3 1 4 0" />
          <path d="M12 12V8" />
          <path d="M12 3.500c1 1 1 2 0 3-1-1-1-2 0-3z" />
        </svg>
      );
    case "anniversary":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M8 3v4M16 3v4M3 10h18" />
          <path d="M12 18.200s-3-1.800-3-3.800a1.700 1.700 0 0 1 3-1 1.700 1.700 0 0 1 3 1c0 2-3 3.800-3 3.800z" />
        </svg>
      );
    case "gift":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="9" width="18" height="12" rx="2" />
          <path d="M12 9v12M3 13h18" />
          <path d="M12 9C9.500 9 8 7.800 8 6.500a2 2 0 0 1 4 0c0-1.300 4-1.300 4 0C16 7.800 14.500 9 12 9z" />
        </svg>
      );
    case "rewards":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.500l1.400 3 3.300.4-2.500 2.200.7 3.200-2.900-1.700-2.900 1.700.7-3.200-2.500-2.200 3.300-.4z" />
        </svg>
      );
    case "phone":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="7" y="3" width="10" height="18" rx="2.500" />
          <path d="M11 18h2" />
        </svg>
      );
    case "shield":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case "heart":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z" />
          <path d="M19 17v4M17 19h4" />
        </svg>
      );
  }
}

export default async function HomePage() {
  const content = await getAllSiteContent();
  const latestBlogs = (await getPublishedBlogs()).slice(0, 3);
  const {
    hero,
    about,
    features,
    screens,
    premium,
    how,
    rewards,
    blogPreview,
    faqs,
    contactSettings,
    finalCta,
  } = content;

  const rotatingWords =
    Array.isArray(hero.rotatingWords) && hero.rotatingWords.length > 0
      ? hero.rotatingWords
      : ["Hearts", "Couple", "Soul", "People"];
  const emails = contactSettings.emails || [];

  const faqsList = Array.isArray(faqs?.items) ? faqs.items : [];
  const faqJsonLd =
    faqsList.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqsList
            .filter((f) => f?.question && (f?.answer || f?.answerText))
            .slice(0, 10)
            .map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: f.answer || f.answerText || "",
              },
            })),
        }
      : null;

  return (
    <div className="site">
      <SiteHeader />

      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <main>
        {/* HERO */}
        <section id="home" className="hero band" style={{ paddingBlock: "0" }}>
          <svg className="heart" style={{ left: "4%", top: "12%", width: "26px" }} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z" /></svg>
          <svg className="heart" style={{ left: "46%", top: "8%", width: "16px", animationDelay: "-2s" }} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z" /></svg>
          <svg className="heart" style={{ left: "8%", bottom: "10%", width: "18px", animationDelay: "-4s" }} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z" /></svg>
          <div className="wrap">
            <div className="in-load">
              <span className="chip"><i></i>{hero.badge}</span>
              <h1>
                <span className="hero-line">{hero.prefix}</span>
                <span className="hero-line hero-line-accent">
                  <span className="rotating-word-slot">
                    <em
                      className="rotating-word"
                      aria-live="polite"
                      data-words={JSON.stringify(rotatingWords)}
                    >
                      {rotatingWords[0]}
                    </em>
                  </span>
                  <span>{hero.suffix}</span>
                </span>
              </h1>
              <p className="lead">{hero.lead}</p>
              <div className="ctas">
                <button className="btn pri" type="button" data-modal="download">{hero.primaryCta}</button>
                <a className="btn sec" href="#features" data-go="features">{hero.secondaryCta}</a>
              </div>
              <div className="trust">
                {(hero.trustItems || []).map((item, idx) => (
                  <span key={`${item}-${idx}`}>
                    {idx === 0 && (
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
                    )}
                    {idx === 1 && (
                      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                    )}
                    {idx >= 2 && (
                      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.500" /><path d="M11 18h2" /></svg>
                    )}
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="hero-vis">
              <div className="glow"></div>
              <div className="float f1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z" /></svg>{hero.floatTop}</div>
              <div className="phone" style={{ "--pw": "300px" }}>
                <div className="screen splash">
                  <Image src="/jaanify-logo.png" width={945} height={945} alt="Jaanify logo" unoptimized style={{ height: "auto" }} />
                  <b>Jaanify</b>
                  <small>Bringing Hearts Closer.</small>
                  <span className="tag">{hero.previewLabel}</span>
                </div>
              </div>
              <div className="float f2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z" /></svg>{hero.floatBottom}</div>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="about band">
          <div className="wrap">
            <div className="rv">
              <span className="eyebrow">{about.eyebrow}</span>
              <h2>{about.heading}</h2>
              <p className="lead">{about.lead}</p>
              <div className="points">
                {(about.points || []).map((pt, idx) => (
                  <div className="pt" key={`${pt.title}-${idx}`}>
                    <div className="ic">
                      {renderFeatureIcon(idx === 0 ? "chat" : idx === 1 ? "heart" : "shield")}
                    </div>
                    <div>
                      <b>{pt.title}</b>
                      <span>{pt.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="art-wrap rv">
              <svg className="art" viewBox="0 0 520 420" role="img" aria-label="Illustration of two chat bubbles joined by a heart">
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF8DB5" /><stop offset="1" stopColor="#FF4D8D" /></linearGradient>
                  <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#FF4D8D" floodOpacity=".28" /></filter>
                </defs>
                <circle cx="270" cy="210" r="190" fill="#FFF0F5" />
                <circle cx="270" cy="210" r="132" fill="#FFE3EE" />
                <g filter="url(#sh)">
                  <rect x="40" y="86" width="228" height="108" rx="30" fill="#fff" />
                  <path d="M84 194l-6 36 38-36z" fill="#fff" />
                </g>
                <rect x="68" y="116" width="150" height="12" rx="6" fill="#F8C9DA" />
                <rect x="68" y="142" width="110" height="12" rx="6" fill="#FBDDE8" />
                <g filter="url(#sh)">
                  <rect x="252" y="226" width="228" height="108" rx="30" fill="url(#g1)" />
                  <path d="M436 334l6 36-38-36z" fill="#FF4D8D" />
                </g>
                <rect x="280" y="256" width="150" height="12" rx="6" fill="#fff" opacity=".85" />
                <rect x="280" y="282" width="100" height="12" rx="6" fill="#fff" opacity=".55" />
                <g filter="url(#sh)"><circle cx="268" cy="210" r="46" fill="#fff" /></g>
                <path d="M268 236s-26-16-26-34a14 14 0 0 1 26-7 14 14 0 0 1 26 7c0 18-26 34-26 34z" fill="#FF4D8D" />
                <circle cx="96" cy="300" r="7" fill="#FF4D8D" opacity=".5" /><circle cx="430" cy="110" r="9" fill="#FF4D8D" opacity=".35" /><circle cx="470" cy="180" r="5" fill="#FF4D8D" opacity=".5" /><circle cx="60" cy="40" r="6" fill="#FF4D8D" opacity=".3" />
              </svg>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="features band">
          <div className="wrap">
            <div className="center rv">
              <span className="eyebrow">{features.eyebrow}</span>
              <h2>{features.heading}</h2>
              <p className="lead">{features.lead}</p>
            </div>
            <div className="fgrid">
              {(features.items || []).map((item, idx) => (
                <article className="fcard rv" key={`${item.title}-${idx}`}>
                  <div className="fic">{renderFeatureIcon(item.icon)}</div>
                  <h3>
                    {item.title}
                    {item.badge && <span className="soon">{item.badge}</span>}
                  </h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SCREENS */}
        <section id="screens" className="band">
          <div className="wrap">
            <div className="center rv">
              <span className="eyebrow">{screens.eyebrow}</span>
              <h2>{screens.heading}</h2>
              <p className="lead">{screens.lead}</p>
            </div>
            <div className="stage rv">
              <button className="phone s1" type="button" data-preview="0" aria-label="Show Chats preview">
                <span className="screen ui-screen ui-chats">
                  <span className="ui-bar">
                    <span className="ui-av">A</span>
                    <span className="ui-meta">
                      <b>Ayesha</b>
                      <small>Online now</small>
                    </span>
                    <span className="ui-pill">Verified</span>
                  </span>
                  <span className="ui-chat-body">
                    <span className="ui-msg in">Did you reach safely? ♡</span>
                    <span className="ui-msg out">Just got home! Thinking of you</span>
                    <span className="ui-msg in ui-voice">
                      <span className="ui-play" aria-hidden="true">▶</span>
                      <span className="ui-wave" aria-hidden="true"><i /><i /><i /><i /><i /></span>
                      <small>0:18</small>
                    </span>
                    <span className="ui-msg out">Can’t wait for Friday dinner</span>
                  </span>
                  <span className="ui-input">
                    <span>Write a message...</span>
                    <span className="ui-send" aria-hidden="true">↑</span>
                  </span>
                </span>
              </button>

              <button className="phone s2" type="button" data-preview="1" aria-label="Show Calls preview">
                <span className="screen ui-screen ui-calls">
                  <span className="ui-call-top">
                    <span className="ui-lock-pill">Private Call</span>
                  </span>
                  <span className="ui-call-center">
                    <span className="ui-call-ring">
                      <span className="ui-call-av">Z &amp; S</span>
                    </span>
                    <b>Zain &amp; Sara</b>
                    <small>04:18 • End-to-end encrypted</small>
                  </span>
                  <span className="ui-call-dock" aria-hidden="true">
                    <span className="ui-dock-btn">
                      <svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><path d="M12 19v3" /></svg>
                    </span>
                    <span className="ui-dock-btn">
                      <svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3z" /></svg>
                    </span>
                    <span className="ui-dock-btn end">
                      <svg viewBox="0 0 24 24"><path d="M4 15c4.5-3.5 11.5-3.5 16 0" /><path d="M6 15v2.5M18 15v2.5" /></svg>
                    </span>
                  </span>
                </span>
              </button>

              <button className="phone s3" type="button" data-preview="2" aria-label="Show Partner preview">
                <span className="screen ui-screen ui-partner">
                  <span className="ui-partner-head">
                    <span>
                      <small>Partner Space</small>
                      <b>Just for two</b>
                    </span>
                    <span className="ui-heart-badge" aria-hidden="true">♥</span>
                  </span>
                  <span className="ui-partner-hero">
                    <small>Together</small>
                    <strong>214 days</strong>
                    <span>Next date: Friday, 8:00 PM</span>
                  </span>
                  <span className="ui-partner-tiles">
                    <span className="ui-tile">
                      <b>Love note</b>
                      <small>“Proud of you today”</small>
                    </span>
                    <span className="ui-tile">
                      <b>Memories</b>
                      <small>48 saved moments</small>
                    </span>
                  </span>
                  <span className="ui-goal">
                    <span>
                      <b>Weekend trip</b>
                      <small>80%</small>
                    </span>
                    <span className="ui-goal-bar"><i /></span>
                  </span>
                </span>
              </button>
            </div>
            <div className="cap rv" role="tablist" aria-label="App preview screens">
              {(screens.tabs || ["Chats", "Calls", "Partner"]).slice(0, 3).map((tab, idx) => (
                <button
                  key={`${tab}-${idx}`}
                  type="button"
                  data-screen={String(idx)}
                  role="tab"
                  aria-selected={idx === 0}
                  className={idx === 0 ? "active" : undefined}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* PREMIUM */}
        <section id="premium" className="premium band">
          <div className="wrap">
            <div className="center rv">
              <span className="eyebrow">{premium.eyebrow}</span>
              <h2>{premium.heading}</h2>
              <p className="lead">{premium.lead}</p>
            </div>
            <div className="pgrid">
              {(premium.plans || []).map((plan, idx) => (
                <article
                  className={`plan${plan.highlighted ? " hot" : ""} rv`}
                  key={`${plan.name}-${idx}`}
                >
                  {plan.badge && <span className="badge">{plan.badge}</span>}
                  <h3>{plan.name}</h3>
                  <div className="price"><b>{plan.price}</b><span>{plan.period}</span></div>
                  <ul>
                    {(plan.features || []).map((feat, fIdx) => (
                      <li key={`${feat}-${fIdx}`}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" /></svg>
                        {feat}
                      </li>
                    ))}
                  </ul>
                  <button
                    className={`btn ${plan.highlighted ? "pri" : "sec"}`}
                    type="button"
                    data-modal="plan"
                  >
                    {plan.cta}
                  </button>
                </article>
              ))}
            </div>
            <p className="note rv">{premium.note}</p>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="how band">
          <div className="wrap">
            <div className="center rv">
              <span className="eyebrow">{how.eyebrow}</span>
              <h2>{how.heading}</h2>
              <p className="lead">{how.lead}</p>
            </div>
            <div className="steps">
              {(how.steps || []).map((step, idx) => (
                <article className="step rv" key={`${step.title}-${idx}`}>
                  <div className="step-head">
                    <div className="step-icon">{renderFeatureIcon(step.icon)}</div>
                    <span className="step-num">{step.label}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* REWARDS */}
        <section id="rewards" className="rewards band">
          <div className="wrap">
            <div className="rewards-copy rv">
              <span className="eyebrow">{rewards.eyebrow}</span>
              <h2>{rewards.heading}</h2>
              <p className="lead">{rewards.lead}</p>
              <div className="gifts" aria-label="Planned gift tiers">
                {(rewards.tiers || []).map((tier, idx) => (
                  <span key={`${tier}-${idx}`}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2" /><path d="M12 9v12M3 13h18" /></svg>
                    {tier}
                  </span>
                ))}
              </div>
              <p className="small">{rewards.footnote}</p>
            </div>
            <div className="rewards-visual">
              <div className="rcard rv">
                <div className="top2">
                  <b>{rewards.cardTitle}</b>
                  <span className="coin"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /></svg>{rewards.coinLabel}</span>
                </div>
                <div className="pts">
                  <span className="pts-val" data-target={String(rewards.points || 50)}>
                    {rewards.points || 50}
                  </span>
                  <small>{rewards.pointsUnit}</small>
                </div>
                <div className="eq">
                  <span>{rewards.verifyPart}</span>
                  <span>+</span>
                  <span>{rewards.subscribePart}</span>
                </div>
                <div className="pbar" role="img" aria-label="Example progress toward a gift"><i></i></div>
                <p className="pcap">{rewards.progressCaption}</p>
              </div>
            </div>
          </div>
        </section>

        {/* BLOG PREVIEW */}
        <section className="home-blog band" aria-labelledby="home-blog-heading">
          <div className="wrap">
            <div className="home-blog-heading">
              <div>
                <span className="eyebrow">{blogPreview.eyebrow}</span>
                <h2 id="home-blog-heading">{blogPreview.heading}</h2>
                <p className="lead">{blogPreview.lead}</p>
              </div>
              <Link className="btn sec" href="/blog">{blogPreview.cta}</Link>
            </div>
            <div className="home-blog-grid">
              {latestBlogs.map((post) => (
                <article className="home-blog-card" key={post.slug}>
                  <Link className="home-blog-image" href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`}>
                    <Image
                      src={resolveBlogImageSrc(post.image)}
                      alt={post.imageAlt}
                      fill
                      sizes="(max-width: 650px) 100vw, (max-width: 1000px) 50vw, 33vw"
                      unoptimized
                    />
                  </Link>
                  <div className="home-blog-copy">
                    <span className="home-blog-category">{post.category}</span>
                    <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
                    <p>{post.description}</p>
                    <div className="home-blog-meta">
                      <span>{post.authorName}</span>
                      <time dateTime={post.date}>{formatArticleDate(post.date)}</time>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section id="stories" className="band">
          <div className="wrap">
            <div className="center rv">
              <span className="eyebrow">Stories</span>
              <h2>Made for moments like these</h2>
              <p className="lead">Placeholder cards for now. Real words from Jaanify users will replace them after launch.</p>
            </div>
            <div className="slidewrap rv">
              <div className="slider" id="slider" tabIndex="0" aria-label="Testimonials, scroll sideways">
                <figure className="slide" style={{ margin: "0" }}><span className="ph-tag">Placeholder</span><q>A short story from a user about staying close to friends and family will appear here.</q><div className="who"><div className="av"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z" /></svg></div><div><b>User name</b><span>City</span></div></div></figure>
                <figure className="slide" style={{ margin: "0" }}><span className="ph-tag">Placeholder</span><q>A user&apos;s note about remembering an anniversary or a special date will appear here.</q><div className="who"><div className="av"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z" /></svg></div><div><b>User name</b><span>City</span></div></div></figure>
                <figure className="slide" style={{ margin: "0" }}><span className="ph-tag">Placeholder</span><q>A couple&apos;s own words about their shared Partner space will appear here.</q><div className="who"><div className="av"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z" /></svg></div><div><b>User name</b><span>City</span></div></div></figure>
                <figure className="slide" style={{ margin: "0" }}><span className="ph-tag">Placeholder</span><q>Feedback about feeling safe and verified on Jaanify will appear here.</q><div className="who"><div className="av"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z" /></svg></div><div><b>User name</b><span>City</span></div></div></figure>
              </div>
              <div className="arrows">
                <button className="arr" type="button" id="prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
                <button className="arr" type="button" id="next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="faq band">
          <div className="wrap">
            <div className="center rv">
              <span className="eyebrow">{faqs.eyebrow}</span>
              <h2>{faqs.heading}</h2>
            </div>
            <div className="flist rv" id="flist">
              {(faqs.items || []).map((item, index) => (
                <div
                  className={index === 0 ? "fq open" : "fq"}
                  key={`${item.question}-${index}`}
                >
                  <button type="button" aria-expanded={index === 0}>
                    <span>{item.question}</span>
                    <span className="pm">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                  </button>
                  <div className="ans">
                    <div>
                      <p>{item.answer}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section className="contact-section band" id="contact">
          <div className="wrap">
            <div className="contact-intro">
              <span className="eyebrow">{contactSettings.homeEyebrow}</span>
              <h2>{contactSettings.homeHeading}</h2>
              <p>{contactSettings.homeLead}</p>
              <div className="contact-email-list">
                <span className="contact-email-caption">You can also reach us at</span>
                {emails.map((email) => (
                  <a href={`mailto:${email}`} key={email}>
                    <span aria-hidden="true">✉</span>
                    {email}
                  </a>
                ))}
              </div>
              <Link className="contact-page-link" href="/contact-us">
                Visit our contact page <span aria-hidden="true">→</span>
              </Link>
            </div>
            <ContactFormPanel idPrefix="home-contact" />
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="final band" aria-labelledby="ctah">
          <div className="wrap">
            <div className="fbox rv">
              <svg className="heart" style={{ left: "6%", top: "14%", width: "30px" }} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z" /></svg>
              <svg className="heart" style={{ right: "8%", bottom: "16%", width: "24px", animationDelay: "-3s" }} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z" /></svg>
              <h2 id="ctah"><span>{finalCta.line1}</span> <span>{finalCta.line2}</span></h2>
              <p className="cta-copy">{finalCta.lead}</p>
              <button className="btn pri" type="button" data-modal="download">{finalCta.buttonText}</button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter emails={emails} />
    </div>
  );
}
