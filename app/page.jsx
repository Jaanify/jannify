import Image from "next/image";
import Link from "next/link";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";
import ContactForm from "../components/contact-form";
import { blogAuthors, blogPosts, formatArticleDate } from "../data/blogs";
import { contactEmails } from "../data/contact";

const faqQuestions = [
  [
    "What is Jaanify?",
    "Jaanify is a social and relationship-focused app. You can chat with friends and, when you choose, connect with a Partner in a dedicated shared space.",
  ],
  [
    "Is Jaanify only for couples?",
    "No. Friends and everyday chat are part of Jaanify. The Partner space is a separate, optional experience for people who want to connect with someone special.",
  ],
  [
    "Do I need to pay to use Jaanify?",
    "Chatting with friends is free. Connecting with a Partner needs a Plus or Premium membership. Final plan details are confirmed at launch.",
  ],
  [
    "How does the Partner connection work?",
    "Partner connections are mutual. Both people must agree to link before any shared space is created, and either person can disconnect independently.",
  ],
  [
    "Why is identity verification part of Jaanify?",
    "Verification helps keep the community genuine. Verified members receive a badge that is separate from a paid membership badge. Availability depends on the verification services in each country.",
  ],
  [
    "How is my privacy protected?",
    "Privacy and consent are built into Jaanify. Plans include encrypted storage, end-to-end encrypted messaging, privacy settings, blocking and reporting, and account deletion.",
  ],
  [
    "When can I download the app?",
    "Jaanify is coming soon to Android and iOS. Download links will appear on this page as soon as the app is live.",
  ],
];

export default function HomePage() {
  return (
    <div className="site">
<SiteHeader />

<main>
{/* HERO */}
<section id="home" className="hero band" style={{ "paddingBlock": "0" }}>
  <svg className="heart" style={{ "left": "4%", "top": "12%", "width": "26px" }} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg>
  <svg className="heart" style={{ "left": "46%", "top": "8%", "width": "16px", "animationDelay": "-2s" }} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg>
  <svg className="heart" style={{ "left": "8%", "bottom": "10%", "width": "18px", "animationDelay": "-4s" }} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg>
  <div className="wrap">
    <div className="in-load">
      <span className="chip"><i></i>Launching soon on Android and iOS</span>
      <h1>Bringing <em>Hearts</em> Closer.</h1>
      <p className="lead">Jaanify is a private, trusted space to chat with friends, connect with your Partner and keep the moments that matter, all in one place.</p>
      <div className="ctas">
        <button className="btn pri" type="button" data-modal="download">Download App</button>
        <a className="btn sec" href="#features" data-go="features">Explore Features</a>
      </div>
      <div className="trust">
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>Verified profiles</span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Privacy first</span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/></svg>Android and iOS</span>
      </div>
    </div>
    <div className="hero-vis">
      <div className="glow"></div>
      <div className="float f1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg>Partner connected</div>
      <div className="phone" style={{ "--pw": "300px" }}>
        <div className="screen splash">
          <Image src="/jaanify-logo.png" width={945} height={945} alt="Jaanify logo" unoptimized style={{ height: "auto" }} />
          <b>Jaanify</b>
          <small>Bringing Hearts Closer.</small>
          <span className="tag">App preview coming soon</span>
        </div>
      </div>
      <div className="float f2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/></svg>Moments, saved together</div>
    </div>
  </div>
</section>

{/* ABOUT */}
<section id="about" className="about band">
  <div className="wrap">
    <div className="rv">
      <span className="eyebrow">About Jaanify</span>
      <h2>A closer way to stay connected.</h2>
      <p className="lead">Jaanify began as an idea for couples and grew into a home for every close relationship. Chat with friends every day. When you are ready, connect with your Partner in a dedicated space for dates, memories, goals and love notes.</p>
      <div className="points">
        <div className="pt"><div className="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.600A8 8 0 1 1 21 12z"/></svg></div><div><b>Friends and everyday chat</b><span>Simple, private messaging for the people in your life.</span></div></div>
        <div className="pt"><div className="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg></div><div><b>A space just for two</b><span>A mutual Partner connection, separate from everything else.</span></div></div>
        <div className="pt"><div className="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg></div><div><b>Built on trust</b><span>Identity verification, privacy and consent come first.</span></div></div>
      </div>
    </div>
    <div className="art-wrap rv">
      <svg className="art" viewBox="0 0 520 420" role="img" aria-label="Illustration of two chat bubbles joined by a heart">
        <defs>
          <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF8DB5"/><stop offset="1" stopColor="#FF4D8D"/></linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#FF4D8D" floodOpacity=".28"/></filter>
        </defs>
        <circle cx="270" cy="210" r="190" fill="#FFF0F5"/>
        <circle cx="270" cy="210" r="132" fill="#FFE3EE"/>
        <g filter="url(#sh)">
          <rect x="40" y="86" width="228" height="108" rx="30" fill="#fff"/>
          <path d="M84 194l-6 36 38-36z" fill="#fff"/>
        </g>
        <rect x="68" y="116" width="150" height="12" rx="6" fill="#F8C9DA"/>
        <rect x="68" y="142" width="110" height="12" rx="6" fill="#FBDDE8"/>
        <g filter="url(#sh)">
          <rect x="252" y="226" width="228" height="108" rx="30" fill="url(#g1)"/>
          <path d="M436 334l6 36-38-36z" fill="#FF4D8D"/>
        </g>
        <rect x="280" y="256" width="150" height="12" rx="6" fill="#fff" opacity=".85"/>
        <rect x="280" y="282" width="100" height="12" rx="6" fill="#fff" opacity=".55"/>
        <g filter="url(#sh)"><circle cx="268" cy="210" r="46" fill="#fff"/></g>
        <path d="M268 236s-26-16-26-34a14 14 0 0 1 26-7 14 14 0 0 1 26 7c0 18-26 34-26 34z" fill="#FF4D8D"/>
        <circle cx="96" cy="300" r="7" fill="#FF4D8D" opacity=".5"/><circle cx="430" cy="110" r="9" fill="#FF4D8D" opacity=".35"/><circle cx="470" cy="180" r="5" fill="#FF4D8D" opacity=".5"/><circle cx="60" cy="40" r="6" fill="#FF4D8D" opacity=".3"/>
      </svg>
    </div>
  </div>
</section>

{/* FEATURES */}
<section id="features" className="features band">
  <div className="wrap">
    <div className="center rv">
      <span className="eyebrow">Features</span>
      <h2>Everything for the people you love</h2>
      <p className="lead">Thoughtful tools for friends and for your Partner, designed to feel warm, simple and private.</p>
    </div>
    <div className="fgrid">
      <article className="fcard rv"><div className="fic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/></svg></div><h3>Partner Connection</h3><p>Link with your Partner through a mutual connection, so your shared space stays between the two of you.</p></article>
      <article className="fcard rv"><div className="fic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.600A8 8 0 1 1 21 12z"/></svg></div><h3>Private Chat</h3><p>Message in real time with voice notes, photos, videos and documents, plus replies and reactions.</p></article>
      <article className="fcard rv"><div className="fic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.800"/><path d="M21 16l-5-5-8 9"/></svg></div><h3>Shared Memories</h3><p>Keep the photos and moments you love together in one place you can both revisit.</p></article>
      <article className="fcard rv"><div className="fic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 16c2 1.500 4 1.500 6 0s4-1.500 6 0 3 1 4 0"/><path d="M12 12V8"/><path d="M12 3.500c1 1 1 2 0 3-1-1-1-2 0-3z"/></svg></div><h3>Birthday Reminders</h3><p>Gentle reminders so you never miss a birthday that matters to you.</p></article>
      <article className="fcard rv"><div className="fic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M12 18.200s-3-1.800-3-3.800a1.700 1.700 0 0 1 3-1 1.700 1.700 0 0 1 3 1c0 2-3 3.800-3 3.800z"/></svg></div><h3>Anniversary Reminders</h3><p>Track anniversaries and important dates, and look forward to each one.</p></article>
      <article className="fcard rv"><div className="fic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M12 9v12M3 13h18"/><path d="M12 9C9.500 9 8 7.800 8 6.500a2 2 0 0 1 4 0c0-1.300 4-1.300 4 0C16 7.800 14.500 9 12 9z"/></svg></div><h3>Digital Gifts<span className="soon">Planned</span></h3><p>Send a thoughtful digital surprise to someone you care about, any day of the year.</p></article>
      <article className="fcard rv"><div className="fic"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.500l1.400 3 3.300.4-2.500 2.200.7 3.200-2.900-1.700-2.900 1.700.7-3.200-2.500-2.200 3.300-.4z"/></svg></div><h3>Rewards &amp; Referrals</h3><p>Invite friends and earn points when they join, verify and subscribe.</p></article>
      <article className="fcard rv"><div className="fic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/><path d="M19 17v4M17 19h4"/></svg></div><h3>Special Moments</h3><p>Love notes, wishlists and shared goals to celebrate the big and small moments.</p></article>
    </div>
  </div>
</section>

{/* SCREENS */}
<section id="screens" className="band">
  <div className="wrap">
    <div className="center rv">
      <span className="eyebrow">App preview</span>
      <h2>See Jaanify in your hands</h2>
      <p className="lead">Real app screens will appear here once they are approved. Until then, these frames hold their place.</p>
    </div>
    <div className="stage rv">
      <div className="phone s1"><div className="screen ph"><div className="box"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.800"/><path d="M21 16l-5-5-8 9"/></svg><b>Chats</b><small>Screenshot placeholder</small></div><div className="dots"><i></i><i></i><i></i><i></i></div></div></div>
      <div className="phone s2"><div className="screen ph"><div className="box"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.800"/><path d="M21 16l-5-5-8 9"/></svg><b>Partner Hub</b><small>Screenshot placeholder</small></div><div className="dots"><i></i><i></i><i></i><i></i></div></div></div>
      <div className="phone s3"><div className="screen ph"><div className="box"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.800"/><path d="M21 16l-5-5-8 9"/></svg><b>Verification</b><small>Screenshot placeholder</small></div><div className="dots"><i></i><i></i><i></i><i></i></div></div></div>
    </div>
    <div className="cap rv"><span>Chats</span><span>Calls</span><span>Partner</span><span>Profile</span></div>
  </div>
</section>

{/* PREMIUM */}
<section id="premium" className="premium band">
  <div className="wrap">
    <div className="center rv">
      <span className="eyebrow">Jaanify Plus</span>
      <h2>Simple plans for your Partner space</h2>
      <p className="lead">Chatting with friends is free. Choose a plan when you are ready to connect with your Partner.</p>
    </div>
    <div className="pgrid">
      <article className="plan rv">
        <h3>Plus</h3>
        <div className="price"><b>$1.99</b><span>/month</span></div>
        <ul>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>Connect with your Partner</li>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>Private Partner space</li>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>Important dates and reminders</li>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>Love notes, wishlist and goals</li>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>Plus badge</li>
        </ul>
        <button className="btn sec" type="button" data-modal="plan">Choose Plus</button>
      </article>
      <article className="plan hot rv">
        <span className="badge">Most complete</span>
        <h3>Premium</h3>
        <div className="price"><b>$2.99</b><span>/month</span></div>
        <ul>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>Everything in Plus</li>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>Enhanced Partner experiences</li>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>Expanded memories and storage</li>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>Extra premium customisation</li>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>Premium badge</li>
        </ul>
        <button className="btn pri" type="button" data-modal="plan">Choose Premium</button>
      </article>
    </div>
    <p className="note rv">Launch pricing. Final plan details are confirmed when the app goes live.</p>
  </div>
</section>

{/* HOW IT WORKS */}
<section id="how" className="band">
  <div className="wrap">
    <div className="center rv">
      <span className="eyebrow">How it works</span>
      <h2>Four steps to feeling closer</h2>
      <p className="lead">From sign-up to your first shared memory in a few minutes.</p>
    </div>
    <div className="steps">
      <div className="step rv"><div className="sn">1</div><div className="mi"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/></svg></div><h3>Sign up</h3><p>Join with your phone number or email and confirm it with a one-time code.</p></div>
      <div className="step rv"><div className="sn">2</div><div className="mi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg></div><h3>Get verified</h3><p>Verify your identity to earn a trust badge and keep the community genuine.</p></div>
      <div className="step rv"><div className="sn">3</div><div className="mi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.600A8 8 0 1 1 21 12z"/></svg></div><h3>Chat with friends</h3><p>Message, share photos and voice notes, and keep every conversation private.</p></div>
      <div className="step rv"><div className="sn">4</div><div className="mi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg></div><h3>Connect your Partner</h3><p>Link up with a mutual connection and start building your shared space.</p></div>
    </div>
  </div>
</section>

{/* REWARDS */}
<section id="rewards" className="rewards band">
  <div className="wrap">
    <div className="rv">
      <span className="eyebrow">Rewards and referrals</span>
      <h2>Invite friends. Earn rewards.</h2>
      <p className="lead">Share Jaanify with people you care about. When a friend you invited verifies their profile and subscribes, you earn points toward gifts.</p>
      <div className="gifts" aria-label="Planned gift tiers">
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M12 9v12M3 13h18"/></svg>PKR 5,000</span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M12 9v12M3 13h18"/></svg>PKR 25,000</span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M12 9v12M3 13h18"/></svg>PKR 75,000</span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M12 9v12M3 13h18"/></svg>and up to PKR 500,000</span>
      </div>
      <p className="small">Points values and gift tiers shown are planned. Eligibility and final rules are announced at launch.</p>
    </div>
    <div className="rcard rv">
      <div className="top2"><b>Your rewards</b><span className="coin"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/></svg>1 point = PKR 1</span></div>
      <div className="pts">50<small>points per invite</small></div>
      <div className="eq"><span>Friend verifies: 10</span><span>+</span><span>Friend subscribes: 40</span></div>
      <div className="pbar" role="img" aria-label="Example progress toward a gift"><i></i></div>
      <p className="pcap">Example progress toward your next gift</p>
    </div>
  </div>
</section>

{/* BLOG PREVIEW */}
<section className="home-blog band" aria-labelledby="home-blog-heading">
  <div className="wrap">
    <div className="home-blog-heading">
      <div>
        <span className="eyebrow">From the Jaanify blog</span>
        <h2 id="home-blog-heading">Ideas for feeling closer</h2>
        <p className="lead">Thoughtful reads on connection, communication and the moments that matter.</p>
      </div>
      <Link className="btn sec" href="/blog">Explore all stories</Link>
    </div>
    <div className="home-blog-grid">
      {blogPosts.slice(0, 3).map((post) => {
        const author = blogAuthors[post.author];

        return (
          <article className="home-blog-card" key={post.slug}>
            <Link className="home-blog-image" href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`}>
              <Image
                src={`/images/blog/${post.image}`}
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
                <span>{author.name}</span>
                <time dateTime={post.date}>{formatArticleDate(post.date)}</time>
              </div>
            </div>
          </article>
        );
      })}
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
        <figure className="slide" style={{ "margin": "0" }}><span className="ph-tag">Placeholder</span><q>A short story from a user about staying close to friends and family will appear here.</q><div className="who"><div className="av"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg></div><div><b>User name</b><span>City</span></div></div></figure>
        <figure className="slide" style={{ "margin": "0" }}><span className="ph-tag">Placeholder</span><q>A user's note about remembering an anniversary or a special date will appear here.</q><div className="who"><div className="av"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg></div><div><b>User name</b><span>City</span></div></div></figure>
        <figure className="slide" style={{ "margin": "0" }}><span className="ph-tag">Placeholder</span><q>A couple's own words about their shared Partner space will appear here.</q><div className="who"><div className="av"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg></div><div><b>User name</b><span>City</span></div></div></figure>
        <figure className="slide" style={{ "margin": "0" }}><span className="ph-tag">Placeholder</span><q>Feedback about feeling safe and verified on Jaanify will appear here.</q><div className="who"><div className="av"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg></div><div><b>User name</b><span>City</span></div></div></figure>
      </div>
      <div className="arrows">
        <button className="arr" type="button" id="prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button className="arr" type="button" id="next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
    </div>
  </div>
</section>

{/* FAQ */}
<section id="faq" className="faq band">
  <div className="wrap">
    <div className="center rv">
      <span className="eyebrow">FAQ</span>
      <h2>Questions, answered</h2>
    </div>
    <div className="flist rv" id="flist">
      {faqQuestions.map(([question, answer], index) => (
        <div
          className={index === 0 ? "fq open" : "fq"}
          key={question}
        >
          <button type="button" aria-expanded={index === 0}>
            <span>{question}</span>
            <span className="pm">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
          </button>
          <div className="ans">
            <div>
              <p>{answer}</p>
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
      <span className="eyebrow">Get in touch</span>
      <h2>We’d love to hear from you.</h2>
      <p>Questions, feedback, or just want to say hello? Send us a message and our team will be in touch.</p>
      <div className="contact-email-list">
        <span className="contact-email-caption">You can also reach us at</span>
        {contactEmails.map((email) => (
          <a href={`mailto:${email}`} key={email}>
            <span aria-hidden="true">✉</span>
            {email}
          </a>
        ))}
      </div>
      <Link className="contact-page-link" href="/contact">
        Visit our contact page <span aria-hidden="true">→</span>
      </Link>
    </div>
    <div className="contact-form-panel">
      <div className="contact-form-heading">
        <span className="contact-form-icon" aria-hidden="true">✦</span>
        <div>
          <h2>Send us a message</h2>
          <p>We’ll get back to you as soon as we can.</p>
        </div>
      </div>
      <ContactForm idPrefix="home-contact" />
    </div>
  </div>
</section>

{/* FINAL CTA */}
<section className="final band" aria-labelledby="ctah">
  <div className="wrap">
    <div className="fbox rv">
      <svg className="heart" style={{ "left": "6%", "top": "14%", "width": "30px" }} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg>
      <svg className="heart" style={{ "right": "8%", "bottom": "16%", "width": "24px", "animationDelay": "-3s" }} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.600 4.600 0 0 1 8-3 4.600 4.600 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg>
      <h2 id="ctah">Make Every Moment More Meaningful.</h2>
      <p>Stay connected, celebrate special moments, and create memories together with Jaanify.</p>
      <button className="btn pri" type="button" data-modal="download">Download App</button>
    </div>
  </div>
</section>
</main>

<SiteFooter />
    </div>
  );
}
