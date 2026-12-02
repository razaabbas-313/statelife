import "./styles/tokens.css";
import "./styles/main.css";
import { agent, official } from "./config/agent.js";
import { takafulPlans, articles, faqs, faqCategories, finder, stats, products } from "./data/content.js";
import { esc, icon, waIcon, waLink, waDigits, normalisePkMobile, validName } from "./lib/util.js";
import { getLead, applyLead } from "./lib/lead.js";
import { calculatorSection, initCalculator } from "./lib/calculator.js";
import { track, startTracking } from "./lib/track.js";

// Personalised link (/ali-raza): fill the whole site with that lead's details before anything renders
applyLead(agent, getLead());

// Presenter preview: ?wa=923001234567 lets MarsevTech demo live WhatsApp with their own number (not stored)
const qWa = waDigits(new URLSearchParams(location.search).get("wa"));
if (agent.demoMode && !waDigits(agent.whatsapp) && qWa.length >= 11) agent.whatsapp = qWa;
const hasWA = !!waDigits(agent.whatsapp);
const hasPhone = !!agent.phone.trim();
const hasEmail = !!agent.email.trim();
const affiliation = agent.verifiedAffiliation || agent.affiliationLabelWhenUnverified;
const firstName = agent.name.split(" ")[0];
// The advisor's uploaded profile photo as a small round avatar ("" when there is no photo)
const avatar = (cls) => (agent.photo ? `<img class="ava ${cls}" src="${esc(agent.photo)}" alt="" />` : "");

// ---- Theme from config ----
const t = agent.theme;
const root = document.documentElement.style;
root.setProperty("--primary", t.primary);
root.setProperty("--navy", t.navy);
root.setProperty("--soft", t.softBlue);
root.setProperty("--gold", t.gold);
root.setProperty("--text", t.text);

const ext = (url, label, cls = "link") =>
  `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${label}${icon("ext", "ic-sm")}<span class="sr">(opens in a new tab)</span></a>`;
const placeholder = (txt) => `<span class="ph">${esc(txt)}</span>`;

/* ======================= SECTIONS ======================= */

const logoMark = `<svg viewBox="0 0 64 64" class="logo-mark" aria-hidden="true"><rect width="64" height="64" rx="16" fill="var(--navy)"/><path d="M32 11 50 18v13c0 11-7.500 19.500-18 23C21.500 50.500 14 42 14 31V18z" fill="var(--primary)" stroke="var(--gold)" stroke-width="2.500"/><path d="M23 33l6 6 12-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const brandMark = (onDark = false) => agent.stateLifeLogo
  ? `<img class="sl-logo ${onDark ? "on-dark" : ""}" src="${esc(agent.stateLifeLogo)}" alt="State Life Insurance Corporation of Pakistan logo" width="92" height="37" /><span class="brand-sep" aria-hidden="true"></span>`
  : logoMark;

const navLinks = [
  ["#home", "Home"], ["#advisor", "About Advisor"], ["#solutions", "Insurance Solutions"],
  ["#illustration", "Premium Calculator"], ["#how", "How It Works"], ["#faq", "FAQs"], ["#contact", "Contact"],
];

const header = () => `
${agent.demoMode ? `<div class="demo-bar" role="note">${esc(agent.demoBadge)}</div>` : ""}
<header class="site-header" id="top">
  <div class="container nav">
    <a class="brand" href="#home" aria-label="${esc(agent.name)} — home">
      ${brandMark()}
      ${avatar("ava-nav")}
      <span class="brand-text"><strong>${esc(agent.name)}</strong><small>${esc(agent.roleShort)}</small></span>
    </a>
    <nav id="site-nav" class="nav-links" aria-label="Main">
      <ul>${navLinks.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul>
      <a class="btn btn-gold nav-cta-mobile" href="#contact">Free Consultation</a>
    </nav>
    <a class="btn btn-gold nav-cta" href="#contact">Free Consultation</a>
    <button class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">
      <span class="i-open">${icon("menu")}</span><span class="i-close">${icon("close")}</span>
    </button>
  </div>
</header>`;

const heroArt = () =>
  agent.heroImage
    ? `<img src="${esc(agent.heroImage)}" alt="A Pakistani father, mother and daughter smiling together as they read a notebook at home" width="840" height="980" fetchpriority="high" decoding="async" />`
    : `<svg viewBox="0 150 560 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of two parents and two children standing together under a protective arch" class="hero-svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6fa"/><stop offset="1" stop-color="#f4f9fe"/></linearGradient>
    <linearGradient id="arch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0757A6"/><stop offset="1" stop-color="#07346B"/></linearGradient>
  </defs>
  <rect width="560" height="640" fill="url(#sky)"/>
  <circle cx="420" cy="140" r="64" fill="#D3A34D" opacity=".85"/>
  <circle cx="420" cy="140" r="92" fill="#D3A34D" opacity=".15"/>
  <path d="M60 640V300a220 220 0 0 1 440 0v340z" fill="url(#arch)"/>
  <path d="M100 640V305a180 180 0 0 1 360 0v335z" fill="#EFF6FC"/>
  <path d="M0 560c90-30 180-40 280-24s190 6 280-26V640H0z" fill="#d7e8f8"/>
  <!-- father -->
  <g><rect x="150" y="360" width="76" height="190" rx="34" fill="#07346B"/><circle cx="188" cy="318" r="36" fill="#c98f66"/><path d="M152 312c4-30 28-40 52-34 18 4 26 18 22 34-12-14-34-18-74 0z" fill="#1b1b2a"/><rect x="160" y="540" width="26" height="60" rx="10" fill="#172B4D"/><rect x="190" y="540" width="26" height="60" rx="10" fill="#172B4D"/></g>
  <!-- mother -->
  <g><path d="M300 372c0-26 18-40 40-40s40 14 40 40l14 180H286z" fill="#0757A6"/><circle cx="340" cy="316" r="34" fill="#d9a07a"/><path d="M304 316c-6-40 30-58 58-44 22 10 24 36 14 56-4-24-20-34-34-32-20 2-34 8-38 20z" fill="#2a1d1a"/><path d="M308 300c6-30 54-34 66-2-24-14-46-14-66 2z" fill="#D3A34D" opacity=".95"/></g>
  <!-- child 1 -->
  <g><rect x="242" y="450" width="50" height="104" rx="22" fill="#D3A34D"/><circle cx="267" cy="418" r="26" fill="#d9a07a"/><path d="M243 414c2-22 20-30 36-26 14 3 20 14 16 26-10-10-28-12-52 0z" fill="#1b1b2a"/><rect x="246" y="548" width="20" height="46" rx="8" fill="#172B4D"/><rect x="270" y="548" width="20" height="46" rx="8" fill="#172B4D"/></g>
  <!-- child 2 -->
  <g><rect x="396" y="474" width="44" height="82" rx="20" fill="#5b9bd5"/><circle cx="418" cy="446" r="23" fill="#c98f66"/><path d="M396 442c2-20 18-26 32-22 12 3 18 12 14 22-8-9-24-10-46 0z" fill="#2a1d1a"/><rect x="400" y="550" width="18" height="44" rx="8" fill="#172B4D"/><rect x="420" y="550" width="18" height="44" rx="8" fill="#172B4D"/></g>
</svg>`;

const UR = (txt, cls = "") => `<span class="ur ${cls}" lang="ur" dir="rtl">${txt}</span>`;

const hero = () => `
<section id="home" class="hero">
  <div class="hero-pattern" aria-hidden="true"></div>
  <div class="container hero-grid">
    <div class="hero-copy reveal">
      ${getLead() ? `<p class="hero-for">${avatar("ava-hero") || `<span class="hf-star" aria-hidden="true">✦</span>`} Prepared exclusively for <strong>${esc(agent.name)}</strong>${agent.officeLocation ? ` <span class="hf-city">· ${esc(agent.officeLocation)}</span>` : ""}</p>` : ""}
      <p class="eyebrow"><span class="dot"></span>${esc(affiliation)}</p>
      <h1>Secure Your Family's Tomorrow, <em>Starting Today.</em></h1>
      <p class="hero-ur">${UR("اپنے خاندان کا کل محفوظ بنائیں، آج ہی سے۔")}</p>
      <p class="lead">Explore family protection, education planning, savings, and Tayyab Takaful options with personalized guidance.</p>
      <div class="btn-row">
        <a class="btn btn-gold btn-lg" href="#contact">Get Free Consultation ${icon("arrow")}</a>
        <a class="btn btn-ghost-light btn-lg" href="#solutions">Explore Insurance Plans</a>
      </div>
      <ul class="hero-points">
        <li>${icon("check", "ic-gold")}Free, no-obligation conversation</li>
        <li>${icon("check", "ic-gold")}Official brochure &amp; illustration before you decide</li>
        <li>${icon("check", "ic-gold")}Plain language, no pressure</li>
      </ul>
      <p class="trust-line">Talk to <strong>${esc(agent.name)}</strong> about the available options and request official product information.</p>
    </div>
    <div class="hero-visual reveal">
      <div class="hero-frame">${heroArt()}</div>
      <div class="quick" role="group" aria-labelledby="quick-t">
        <p class="quick-k">Quick plan finder · 30 seconds</p>
        <h2 id="quick-t">What are you planning for?</h2>
        <p class="quick-ur">${UR("آپ کس مقصد کے لیے منصوبہ بندی کر رہے ہیں؟")}</p>
        <div class="quick-opts">
          ${finder.goals.map((g) => `<button type="button" class="quick-opt" data-hero-goal="${g.id}">${icon(g.icon)}<span>${esc(g.label)}</span>${icon("arrow", "ic-sm go")}</button>`).join("")}
        </div>
        <p class="fine">Educational tool · not a policy application · no personal details needed</p>
      </div>
      ${agent.heroImage ? "" : `<p class="art-note">Illustrative artwork — replaced by a licensed family photograph in production.</p>`}
    </div>
  </div>
</section>

<section class="trust-strip" aria-label="Why people start here">
  <div class="container trust-grid">
    <div class="ts">${icon("doc")}<div><strong>Official first</strong><small>Brochure &amp; illustration from State Life</small></div></div>
    <div class="ts">${icon("moon")}<div><strong>Tayyab Takaful</strong><small>SECP-licensed Window Takaful Operation</small></div></div>
    <div class="ts">${icon("shield")}<div><strong>Since ${official.established}</strong><small>State Life's stated year of establishment</small></div></div>
    <div class="ts">${icon("chat")}<div><strong>Free consultation</strong><small>Ask anything, decide at your pace</small></div></div>
  </div>
</section>`;

const why = () => `
<section id="why" class="section why-sec" aria-labelledby="why-h">
  <div class="container">
    <div class="why-grid">
      <div class="why-intro reveal">
        <p class="kicker">Why State Life?</p>
        <h2 id="why-h">A long-standing name in Pakistani insurance</h2>
        <p>The facts below come from State Life's own website. ${esc(agent.name)} is an independent advisor presenting them for your convenience.</p>
        <ol class="why-time">
          <li><span class="wt-y">${official.established}</span><div><strong>Established</strong><p>State Life states that it was established in ${official.established}.</p></div></li>
          <li><span class="wt-y">2023</span><div><strong>Takaful introduced</strong><p>State Life's brand timeline lists the introduction of Takaful insurance in 2023.</p></div></li>
          <li><span class="wt-y wt-now">Today</span><div><strong>Life, health &amp; Takaful</strong><p>A range of plans listed across State Life's official product categories.</p></div></li>
        </ol>
        ${ext(official.site, "Visit the official State Life website", "btn btn-outline")}
      </div>
      <div class="why-cards">
        <article class="why-card reveal"><div class="why-ic">${icon("users")}</div><h3>Life &amp; health insurer</h3><p>State Life describes itself as Pakistan's largest life and health insurer.</p></article>
        <article class="why-card reveal" style="--d:80ms"><div class="why-ic">${icon("moon")}</div><h3>Takaful solutions</h3><p>Its Window Takaful Operation is licensed by the SECP and operates under the “Tayyab” trademark.</p></article>
        <article class="why-card reveal" style="--d:160ms"><div class="why-ic">${icon("phone")}</div><h3>Policyholder services</h3><p>Official helpline <a href="tel:${official.helpline.tel}">${official.helpline.display}</a>, online policy management, payment guide and a complaints help desk.</p></article>
        <article class="why-card reveal" style="--d:240ms"><div class="why-ic">${icon("doc")}</div><h3>Official documents</h3><p>Plans have official product pages, and brochures are published on State Life's website.</p></article>
      </div>
    </div>
    <div class="verify reveal">
      <div class="verify-t">${icon("shield")}<div><strong>Verify before you decide</strong><p>Check any plan, brochure or advisor detail directly with State Life.</p></div></div>
      <div class="verify-links">
        ${ext(official.site, "Official website", "vchip")}
        ${ext(official.contact, "Contact State Life", "vchip")}
        <a class="vchip" href="tel:${official.helpline.tel}">${icon("phone", "ic-sm")} ${official.helpline.display}</a>
      </div>
    </div>
  </div>
</section>`;

const learnTarget = { family: "a1", education: "a2", takaful: "a3" };
const solutions = () => `
<section id="solutions" class="section">
  <div class="container">
    <div class="section-head reveal">
      <p class="kicker">Insurance Solutions</p>
      <h2>What would you like to protect or plan for?</h2>
      <p>Pick the goal closest to your heart. Each is a conversation topic, and nothing here promises a financial outcome; actual benefits depend on the plan terms.</p>
    </div>
    <div class="grid grid-3 cards">
      ${agent.services.map((s, i) => `
      <article class="card reveal" style="--d:${i * 70}ms">
        <div class="card-ic">${icon(s.icon)}</div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.text)}</p>
        <div class="card-actions">
          ${learnTarget[s.id]
            ? `<button class="btn btn-ghost btn-sm" data-article="${learnTarget[s.id]}">Learn More</button>`
            : `<a class="btn btn-ghost btn-sm" href="#plans">Learn More</a>`}
          <button class="btn btn-primary btn-sm" data-discuss="${esc(s.topic)}">Discuss This Plan</button>
        </div>
      </article>`).join("")}
      <article class="card card-cta reveal" style="--d:350ms">
        <h3>Not sure where to start?</h3>
        <p>Answer four quick questions and get a clear topic to discuss.</p>
        <a class="btn btn-gold" href="#finder">Use the Plan Finder ${icon("arrow")}</a>
      </article>
    </div>
  </div>
</section>`;

const ctaBand = (title, text, topic) => `
<section class="cta-band">
  <div class="container cta-inner reveal">
    <div><h2>${title}</h2><p>${text}</p></div>
    <div class="btn-row">
      <button class="btn btn-gold btn-lg" data-discuss="${esc(topic)}">Get Free Consultation ${icon("arrow")}</button>
      ${hasWA ? `<a class="btn btn-wa btn-lg" href="${waLink(agent.whatsapp, `Hello ${agent.name}, I'd like to discuss my options.`)}" target="_blank" rel="noopener noreferrer">${waIcon} WhatsApp ${esc(firstName)}</a>` : ""}
    </div>
  </div>
</section>`;

const statsBanner = () => `
<section id="stats" class="stats" aria-labelledby="stats-h">
  <div class="stats-glow" aria-hidden="true"></div>
  <div class="container stats-grid">
    <div class="stats-copy reveal">
      <p class="stats-k">${esc(official.name)}</p>
      <h2 id="stats-h">Pakistan's Largest Life &amp; Health Insurer</h2>
      <p>State Life states that it was established in ${official.established} and describes itself as the nation's largest life and health insurer, with a AAA rating maintained within the insurance industry.</p>
      ${ext(official.ourBrand, "More Details", "btn btn-light btn-lg")}
      <p class="stats-note">Figures shown as published on State Life's website (checked 30 Nov 2026). The site does not state the period or currency of each tile, so please verify with State Life.</p>
    </div>
    <div class="stat-tiles">
      ${stats.map((s, i) => `
      <div class="stat reveal" style="--d:${i * 80}ms">
        <div class="stat-ic">${icon(s.icon)}</div>
        <div class="stat-n"><span data-count="${s.n}">${s.n}</span><span>${esc(s.suf)}</span></div>
        <p>${esc(s.label)}</p>
      </div>`).join("")}
    </div>
  </div>
</section>`;

const productRange = () => `
<section id="range" class="section range" aria-labelledby="range-h">
  <div class="container">
    <div class="section-head reveal">
      <p class="kicker">State Life Product Range</p>
      <h2 id="range-h">Explore the full range of insurance products</h2>
      <p>Bringing your goals to life: State Life offers life, health, corporate, group, bancassurance and Takaful plans. Browse the official categories below and ask ${esc(firstName)} which fit your goals.</p>
    </div>
    <div class="carousel reveal" role="region" aria-roledescription="carousel" aria-label="State Life product categories">
      <button class="car-btn car-prev" type="button" aria-label="Previous products" disabled>${icon("back")}</button>
      <ul class="car-track" id="car-track" tabindex="0" aria-label="Product categories, scroll horizontally">
        ${products.map((p, i) => `
        <li class="pcard" aria-label="${i + 1} of ${products.length}">
          <div class="pcard-art tone-${i % 4}">${icon(p.icon)}<span class="pcard-n">${String(i + 1).padStart(2, "0")}</span></div>
          <div class="pcard-body">
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.text)}</p>
          </div>
          <div class="pcard-foot">
            <button type="button" class="link-btn" data-discuss="${esc(p.title)}">Ask ${esc(firstName)}</button>
            <a class="pcard-go" href="${official.productList}${p.slug}" target="_blank" rel="noopener noreferrer" aria-label="Official ${esc(p.title)} page (opens in a new tab)">${icon("arrow")}</a>
          </div>
        </li>`).join("")}
      </ul>
      <button class="car-btn car-next" type="button" aria-label="Next products">${icon("arrow")}</button>
    </div>
    <div class="car-dots" id="car-dots" aria-hidden="true"></div>
    <p class="fine center">Category names are State Life's; the short descriptions are summaries. Open the official page for current plans and terms.</p>
  </div>
</section>`;

const plans = () => `
<section id="plans" class="section section-soft">
  <div class="container">
    <div class="section-head reveal">
      <p class="kicker">State Life Takaful Plans</p>
      <h2>Explore the official Tayyab Takaful range</h2>
      <p>Names and key points are taken from State Life's product pages (read 30 Nov 2026). Contribution amounts, benefits and terms must be confirmed in the official brochure.</p>
    </div>
    <div class="grid grid-3 plan-grid">
      ${takafulPlans.map((p) => `
      <article class="plan reveal">
        <div class="plan-top"><span class="chip">${esc(p.goal)}</span><span class="plan-type">${esc(p.type)}</span></div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <ul class="ticks">${p.points.map((x) => `<li>${icon("check", "ic-sm")}${esc(x)}</li>`).join("")}</ul>
        <div class="plan-actions">
          ${ext(p.url, "Official product information")}
          <button class="btn btn-primary btn-sm" data-discuss="${esc(p.name)}">Request Consultation</button>
        </div>
      </article>`).join("")}
    </div>
    <p class="fine center">Official pages list “Takaful Platinum Plus” and “Takaful Platinum Plus Plan”; only the latter page was reachable when checked, so that link is used. Contribution levels, riders and benefits can change — always verify with State Life.</p>
  </div>
</section>`;

const finderSec = () => `
<section id="finder" class="section finder-sec" aria-labelledby="finder-h">
  <div class="container finder2 reveal">
    <aside class="f-side">
      <p class="kicker kicker-light">Interactive Plan Finder</p>
      <h2 id="finder-h">Find your starting point in four steps</h2>
      <p>An educational inquiry tool, not an official policy recommendation. Please don't enter personal or medical details.</p>
      <ol class="f-steps" aria-label="Progress">
        ${["Your goal", "Age group", "Annual budget", "How to reach you"].map((t, i) => `<li><span class="f-n">${i + 1}</span><span>${t}</span></li>`).join("")}
      </ol>
      <ul class="f-points">
        <li>${icon("check", "ic-gold")}Takes about 30 seconds</li>
        <li>${icon("check", "ic-gold")}No personal or medical details</li>
        <li>${icon("check", "ic-gold")}Ends with questions to ask and a ready message</li>
      </ul>
    </aside>
    <div class="finder" id="finder-app" aria-live="polite"></div>
  </div>
</section>`;

const takaful = () => `
<section id="takaful" class="section feature">
  <div class="feature-glow" aria-hidden="true"></div>
  <div class="container feature-grid">
    <div class="reveal">
      <p class="kicker kicker-light">Featured · Tayyab Takaful</p>
      <h2>Protection built on mutual support</h2>
      <p class="lead-light">${icon("moon", "ic-gold")} State Life describes Takaful as “a community-pooling system in which participants contribute their savings into the common fund to help those who need it the most in times of financial difficulty.”</p>
      <div class="btn-row">
        <button class="btn btn-gold btn-lg" data-discuss="Tayyab Takaful — official illustration">Request an Official Illustration</button>
        ${ext(official.takafulCategory, "Official Takaful page", "btn btn-ghost-light btn-lg")}
      </div>
    </div>
    <ol class="feature-list">
      <li class="reveal"><span class="num">1</span><div><h3>What Takaful means</h3><p>A cooperative arrangement. State Life notes that Takaful operators are mutual or cooperative entities whose goal is community well-being, not high profits.</p></div></li>
      <li class="reveal"><span class="num">2</span><div><h3>How contributions work</h3><p>Participants contribute to a common fund that supports members who face financial difficulty. State Life's Pakistani model is described as Wakala–Waqf under the SECP Takaful Rules, 2005.</p></div></li>
      <li class="reveal"><span class="num">3</span><div><h3>Why explore it</h3><p>Some customers prefer a Shariah-compliant, cooperative structure for family protection and long-term saving.</p></div></li>
      <li class="reveal"><span class="num">4</span><div><h3>How to request the illustration</h3><p>Tell ${esc(firstName)} which plan interests you and ask for the official brochure and benefit illustration, or open the brochure from State Life's product page.</p></div></li>
    </ol>
  </div>
</section>`;

const platinum = () => {
  const plan = takafulPlans.find((p) => p.id === "platinum");
  const illusBtn = hasWA
    ? `<a class="btn btn-wa btn-lg" href="${waLink(agent.whatsapp, `Assalam-o-Alaikum ${agent.name}, I'd like the official illustration for Takaful Platinum Plus.`)}" target="_blank" rel="noopener noreferrer">${waIcon} Get my illustration</a>`
    : `<button class="btn btn-wa btn-lg" type="button" data-discuss="Takaful Platinum Plus — official illustration">${waIcon} Get my illustration</button>`;
  return `
<section id="platinum" class="section plat" aria-labelledby="plat-h">
  <div class="hero-pattern" aria-hidden="true"></div>
  <div class="container plat-grid">
    <div class="reveal">
      <span class="chip chip-gold">★ Featured Takaful plan</span>
      <h2 id="plat-h">Platinum Plus: pay for <em>3 years</em>, stay covered for <em>10.</em></h2>
      <p class="plat-ur">${UR("صرف 3 سال ادائیگی، 10 سال کا تحفظ۔")}</p>
      <p class="lead-light">Contributions are payable for the first three years. Coverage then continues to year ten, with maturity benefits and any declared bonuses or surplus as set out in State Life's official brochure.</p>
      <div class="btn-row">
        ${ext(plan.url, "See how Platinum Plus works", "btn btn-gold btn-lg")}
        ${illusBtn}
      </div>
      <p class="plat-note">Official plan details: entry age 1–60, annual contribution mode, minimum contribution Rs. 65,000 (as listed on State Life's page, so please verify in the brochure). Bonuses and surplus are declared by State Life; the official illustration shows how the plan is structured.</p>
    </div>
    <div class="reveal">
      <div class="tl-card" role="img" aria-label="Timeline: contributions in years 1 to 3, coverage continuing to maturity at year 10">
        <p class="tl-k">Your 10-year timeline</p>
        <div class="bars" aria-hidden="true">
          ${Array.from({ length: 10 }, (_, i) => `<div class="bar ${i < 3 ? "pay" : i === 9 ? "mat" : "cov"}"><span class="bar-fig" style="height:${52 + i * 9}px">${i === 9 ? icon("check") : ""}</span><span class="bar-n">${i === 9 ? "10 ✓" : i + 1}</span></div>`).join("")}
        </div>
        <div class="legend"><span><i class="lg pay"></i>You contribute</span><span><i class="lg cov"></i>Covered, no further contributions</span><span><i class="lg mat"></i>Maturity</span></div>
        <div class="tl-stats">
          <div><strong>3</strong><span>contribution years</span></div>
          <div><strong>10</strong><span>years of cover</span></div>
          <div><strong>2×</strong><span>death cover, up to*</span></div>
        </div>
        <p class="fine light">* State Life's page: death coverage of up to twice the Face Value, subject to plan terms. Illustrative chart, not to scale.</p>
      </div>
    </div>
  </div>
</section>`;
};

const testimonials = () => !agent.testimonials.length ? "" : `
<section class="section section-soft"><div class="container">
  <div class="section-head reveal"><p class="kicker">Client Reviews</p><h2>In their own words</h2></div>
  <div class="grid grid-3">${agent.testimonials.map((t) => `<figure class="card reveal"><blockquote>“${esc(t.text)}”</blockquote><figcaption><strong>${esc(t.name)}</strong>${t.city ? ` · ${esc(t.city)}` : ""}</figcaption></figure>`).join("")}</div>
</div></section>`;

const policyholder = () => `
<section class="section ph-strip">
  <div class="container">
    <p class="kicker">Already a State Life policyholder?</p>
    <div class="ph-grid">
      <a class="ph-card" href="${official.policyLogin}" target="_blank" rel="noopener noreferrer">${icon("search")}<div><strong>Check your policy</strong><small>Official policyholder login</small></div></a>
      <a class="ph-card" href="${official.epay}" target="_blank" rel="noopener noreferrer">${icon("coins")}<div><strong>Pay a premium</strong><small>State Life E-pay</small></div></a>
      <a class="ph-card" href="${official.complaints}" target="_blank" rel="noopener noreferrer">${icon("doc")}<div><strong>Help desk</strong><small>Official complaints portal</small></div></a>
      <a class="ph-card" href="tel:${official.helpline.tel}">${icon("phone")}<div><strong>${official.helpline.display}</strong><small>State Life helpline</small></div></a>
    </div>
  </div>
</section>`;


const advisor = () => {
  const parts = agent.name.trim().split(/\s+/);
  const nameHtml = parts.length > 1 ? `${esc(parts.slice(0, -1).join(" "))}<br />${esc(parts[parts.length - 1])}` : esc(agent.name);
  const cta = hasWA
    ? `<a class="btn btn-wa btn-lg" href="${waLink(agent.whatsapp, `Assalam-o-Alaikum ${agent.name}, I'd like to speak with you about my options.`)}" target="_blank" rel="noopener noreferrer">${waIcon} Speak With ${esc(agent.name)}</a>`
    : `<button class="btn btn-wa btn-lg" type="button" data-discuss="Speak with ${esc(agent.name)}">${waIcon} Speak With ${esc(agent.name)}</button>`;
  return `
<section id="advisor" class="section adv" aria-labelledby="adv-h">
  <div class="container adv-grid">
    <div class="adv-photo-wrap reveal">
      <div class="adv-photo">
        ${agent.photo
          ? `<img src="${esc(agent.photo)}" alt="Portrait of ${esc(agent.name)}" width="480" height="600" loading="lazy" />`
          : `<div class="adv-ph" role="img" aria-label="Portrait placeholder for ${esc(agent.name)}"><span>${esc(agent.initials)}</span><small>Professional portrait<br />to be added</small></div>`}
        ${agent.experienceBadge ? `<div class="adv-badge"><strong>${esc(agent.experienceBadge.big)}</strong><span>${esc(agent.experienceBadge.label)}</span></div>` : ""}
      </div>
    </div>
    <div class="adv-copy reveal">
      <p class="kicker">Meet Your Advisor</p>
      <h2 id="adv-h">${nameHtml}</h2>
      <p class="adv-role">${esc(agent.role)}${agent.verifiedAffiliation ? " — " + esc(agent.verifiedAffiliation) : ""}</p>
      ${agent.bio.map((b) => `<p>${esc(b)}</p>`).join("")}
      ${agent.bioIsPlaceholder ? `<p class="note">${icon("doc", "ic-sm")} Draft introduction — to be replaced with ${esc(firstName)}'s own approved biography, photo and credentials. No qualifications or experience are claimed here.</p>` : ""}
      <div class="adv-cards">
        ${agent.advisorHighlights.map((h) => `<div class="adv-card"><h3>${esc(h.title)}</h3>${h.text ? `<p>${esc(h.text)}</p>` : `<p>${placeholder("To be confirmed")}</p>`}</div>`).join("")}
      </div>
      <div class="adv-cta">${cta}</div>
      <p class="adv-office">${agent.officeLocation ? `Office: ${esc(agent.officeLocation)}${agent.mapsUrl ? ` · <a href="${esc(agent.mapsUrl)}" target="_blank" rel="noopener noreferrer">Get directions ↗</a>` : ""}` : `Office: ${placeholder("Address — to be provided")}`}</p>
      <p class="adv-disc">This is ${esc(agent.name)}'s advisor website concept, not the official State Life corporate website.</p>
    </div>
  </div>
</section>`;
};

const how = () => `
<section id="how" class="section">
  <div class="container">
    <div class="section-head reveal"><p class="kicker">How It Works</p><h2>Three calm steps to an informed decision</h2></div>
    <ol class="timeline">
      <li class="reveal"><div class="tl-ic">${icon("chat")}</div><span class="tl-n">Step 1</span><h3>Share Your Goals</h3><p>Tell ${esc(firstName)} what you want to protect or plan for: family, children, savings or retirement.</p></li>
      <li class="reveal"><div class="tl-ic">${icon("search")}</div><span class="tl-n">Step 2</span><h3>Understand Your Options</h3><p>Compare relevant plans in plain language and note the questions you want answered.</p></li>
      <li class="reveal"><div class="tl-ic">${icon("doc")}</div><span class="tl-n">Step 3</span><h3>Request an Official Illustration</h3><p>Ask for State Life's official brochure and benefit illustration, and review it at your own pace.</p></li>
    </ol>
  </div>
</section>`;

const premium = () => `
<section id="premium" class="section">
  <div class="container premium">
    <div class="premium-ic reveal">${icon("calc")}</div>
    <div class="reveal">
      <p class="kicker">Official Premium Information</p>
      <h2>Premiums depend on the plan and the applicant</h2>
      <p>Actual premiums and contributions depend on the product and on applicant information such as age, term and sum assured. This website intentionally shows <strong>no estimates</strong>, because only the insurer's official figures are reliable.</p>
      <p class="fine">When checked on 30 Nov 2026, the official calculator's plan list showed conventional plans. For Takaful plans, request the official brochure and illustration.</p>
      <div class="btn-row">
        ${ext(official.premiumCalculator, "Open Official Premium Calculator", "btn btn-primary btn-lg")}
        <button class="btn btn-ghost btn-lg" data-discuss="Official premium illustration">Ask for an Illustration</button>
      </div>
    </div>
  </div>
</section>`;

const education = () => `
<section id="learn" class="section section-soft">
  <div class="container">
    <div class="section-head reveal"><p class="kicker">Financial Planning Education</p><h2>Learn before you decide</h2><p>Short, factual introductions with links to official sources. Educational only.</p></div>
    <div class="grid grid-4 articles">
      ${articles.map((a) => `
      <article class="article reveal">
        <span class="chip">${esc(a.tag)}</span>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.summary)}</p>
        <div class="article-foot"><small>${esc(a.read)}</small><button class="link-btn" data-article="${a.id}">Read article ${icon("arrow", "ic-sm")}</button></div>
      </article>`).join("")}
    </div>
  </div>
</section>`;

const faqSec = () => `
<section id="faq" class="section">
  <div class="container narrow">
    <div class="section-head reveal"><p class="kicker">FAQs</p><h2>Frequently asked questions</h2><p>Quick, plain-language answers${getLead() ? ` for ${esc(firstName)} and the families ${esc(firstName)} advises` : ""}. Tap a question to open it.</p></div>
    <div class="faq-tools reveal">
      <label class="faq-search">${icon("search")}<span class="sr">Search the FAQs</span><input id="faq-q" type="search" placeholder="Search questions, e.g. nominee, premium, claim…" autocomplete="off" /></label>
      <div class="faq-cats" id="faq-cats" role="group" aria-label="FAQ topics">
        <button type="button" class="faq-cat" data-cat="" aria-pressed="true">All</button>
        ${faqCategories.map((c) => `<button type="button" class="faq-cat" data-cat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("")}
      </div>
    </div>
    <div class="accordion reveal" id="faq-list">
      ${faqs(agent.name, official).map((f, i) => `
      <div class="acc-item" data-cat="${esc(f.cat)}" data-text="${esc((f.q + " " + f.a.replace(/<[^>]+>/g, "")).toLowerCase())}">
        <h3><button class="acc-btn" id="acc-b${i}" aria-expanded="false" aria-controls="acc-p${i}">${esc(f.q)}<span class="acc-ic">${icon("plus")}</span></button></h3>
        <div class="acc-panel" id="acc-p${i}" role="region" aria-labelledby="acc-b${i}"><div><p>${f.a}</p></div></div>
      </div>`).join("")}
      <p class="faq-empty" id="faq-empty" hidden>No questions match that search. Try another word, or ask ${esc(firstName)} directly below.</p>
    </div>
    <div class="faq-cta reveal">
      <div><strong>Still have a question?</strong><span>Ask ${esc(firstName)} directly. It's free and there's no obligation.</span></div>
      <button class="btn btn-gold" type="button" data-discuss="A question about insurance or Takaful">Ask ${esc(firstName)} ${icon("arrow")}</button>
    </div>
  </div>
</section>`;

const contactSec = () => {
  const row = (ic, label, val, href) =>
    `<li>${icon(ic)}<div><small>${label}</small>${val ? (href ? `<a href="${href}">${esc(val)}</a>` : `<span>${esc(val)}</span>`) : placeholder("Demo placeholder — to be provided")}</div></li>`;
  return `
<section id="contact" class="section section-navy">
  <div class="container contact-grid">
    <div class="reveal">
      <p class="kicker kicker-light">Contact &amp; Consultation</p>
      <h2>Request your free consultation</h2>
      <p class="lead-light">Tell ${esc(firstName)} what you'd like to explore. ${hasWA ? "Your message opens in WhatsApp for you to review and send." : "Direct delivery isn't connected in this demo, so you'll get a ready-to-send message instead."}</p>
      <ul class="contact-list">
        ${row("chat", "WhatsApp", agent.whatsapp ? "+" + waDigits(agent.whatsapp) : "", hasWA ? waLink(agent.whatsapp, "Hello " + agent.name) : "")}
        ${row("phone", "Phone", agent.phone, hasPhone ? "tel:" + agent.phone.replace(/[^\d+]/g, "") : "")}
        ${row("mail", "Email", agent.email, hasEmail ? "mailto:" + agent.email : "")}
        ${row("pin", "Office", [agent.officeLocation, agent.officeHours].filter(Boolean).join(" · "), "")}
      </ul>
      <p class="fine light">Official State Life helpline: <a href="tel:${official.helpline.tel}">${official.helpline.display}</a></p>
    </div>
    <form class="form reveal" id="contact-form" novalidate aria-describedby="form-note">
      <div class="field"><label for="f-name">Full name</label><input id="f-name" name="name" autocomplete="name" required maxlength="60" /><p class="err" id="e-name" role="alert"></p></div>
      <div class="field"><label for="f-phone">Mobile number</label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="03XX XXXXXXX" required /><p class="err" id="e-phone" role="alert"></p></div>
      <div class="field"><label for="f-interest">Planning interest</label>
        <select id="f-interest" name="interest" required>
          <option value="">Select a topic…</option>
          ${agent.services.map((s) => `<option>${esc(s.topic)}</option>`).join("")}
          ${takafulPlans.map((p) => `<option>${esc(p.name)}</option>`).join("")}
          <option>Official premium illustration</option>
          <option>Not sure yet</option>
        </select><p class="err" id="e-interest" role="alert"></p></div>
      <div class="field"><label for="f-time">Best time to reach you <span class="opt">(optional)</span></label><select id="f-time" name="time"><option value="">Any time</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></div>
      <div class="field"><label for="f-msg">Message <span class="opt">(optional)</span></label><textarea id="f-msg" name="msg" rows="3" maxlength="400" placeholder="Please don't include medical or financial account details."></textarea></div>
      <button class="btn btn-gold btn-lg btn-block" type="submit" id="f-submit"><span class="btn-label">Submit Inquiry</span><span class="spinner" aria-hidden="true"></span></button>
      <p class="fine light" id="form-note">${esc(agent.privacyNote)}</p>
      <div class="result" id="form-result" tabindex="-1" hidden></div>
    </form>
  </div>
</section>`;
};

const footer = () => `
<footer class="footer">
  <div class="container footer-grid">
    <div>
      <div class="brand brand-light">${brandMark(true)}${avatar("ava-nav")}<span class="brand-text"><strong>${esc(agent.name)}</strong><small>Insurance advisory website concept</small></span></div>
      <p class="fine light">${esc(affiliation)}</p>
      ${agent.stateLifeLogo ? `<p class="fine light">The State Life logo is shown only to identify the insurer whose plans are discussed. It does not indicate endorsement by State Life.</p>` : ""}
      <ul class="plain">
        <li>${agent.phone ? esc(agent.phone) : placeholder("Phone — placeholder")}</li>
        <li>${agent.email ? esc(agent.email) : placeholder("Email — placeholder")}</li>
        <li>${agent.officeLocation ? esc(agent.officeLocation) : placeholder("Office — placeholder")}</li>
      </ul>
    </div>
    <div><h4>Navigate</h4><ul class="plain">${navLinks.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></div>
    <div><h4>Official resources</h4><ul class="plain">
      <li>${ext(official.site, "State Life official website", "link-light")}</li>
      <li>${ext(official.takafulCategory, "Takaful products", "link-light")}</li>
      <li>${ext(official.premiumCalculator, "Premium calculator", "link-light")}</li>
      <li>${ext(official.contact, "State Life contact page", "link-light")}</li></ul></div>
    <div id="privacy"><h4>Privacy</h4><p class="fine light">${esc(agent.privacyNote)}</p></div>
  </div>
  <div class="container disclaimer"><p><strong>Independent advisor disclaimer.</strong> ${esc(agent.disclosure)}</p></div>
  <div class="container footer-bottom"><span>© ${new Date().getFullYear()} ${esc(agent.name)} (concept)</span><span>Designed by ${agent.designer.url ? `<a href="${esc(agent.designer.url)}">${esc(agent.designer.name)}</a>` : esc(agent.designer.name)}</span></div>
</footer>
<div class="wa-widget" id="wa-widget">
  <div class="wa-bubble" id="wa-bubble" role="note" hidden>
    <button class="wa-x" id="wa-x" type="button" aria-label="Dismiss greeting">${icon("close")}</button>
    ${avatar("ava-bubble")}<strong>Assalam o Alaikum!</strong>
    <p>Not sure which plan suits your family? Ask for a free consultation and an official illustration on WhatsApp.</p>
  </div>
  ${hasWA
    ? `<a class="wa-float" id="wa-pill" href="${waLink(agent.whatsapp, `Assalam-o-Alaikum ${agent.name}, I found your website and would like to discuss my options.`)}" target="_blank" rel="noopener noreferrer">${waIcon}<span>WhatsApp ${esc(agent.name)}</span></a>`
    : `<a class="wa-float" id="wa-pill" data-wa-demo href="#contact">${waIcon}<span>WhatsApp ${esc(agent.name)}</span></a>`}
</div>
<div class="mbar" id="mbar">
  ${hasWA ? `<a class="mb-wa" href="${waLink(agent.whatsapp, `Hello ${agent.name}, I'd like to discuss my options.`)}" target="_blank" rel="noopener noreferrer">${waIcon} WhatsApp</a>` : `<a class="mb-alt" href="#finder">${icon("search")} Find my plan</a>`}
  ${hasPhone ? `<a class="mb-call" href="tel:${agent.phone.replace(/[^\d+]/g, "")}">${icon("phone")} Call</a>` : ""}
  <a class="mb-main" href="#contact">Free Consultation</a>
</div>
<dialog id="article-dialog" aria-labelledby="dlg-title"><div class="dlg"><button class="dlg-close" aria-label="Close article" data-close>${icon("close")}</button><div id="dlg-body"></div></div></dialog>
${agent.demoMode ? `<dialog id="demo-dialog" class="demo-dialog" aria-labelledby="demo-title" aria-describedby="demo-text"><div class="dlg demo-dlg">${avatar("ava-dialog") || `<div class="demo-ic">${icon("doc")}</div>`}<span class="chip">${esc(agent.demoBadge)}</span><h2 id="demo-title">${esc(agent.demoNotice.title)}</h2><p id="demo-text">${esc(agent.demoNotice.text)}</p><button class="btn btn-primary btn-lg btn-block" id="demo-ok" type="button">${esc(agent.demoNotice.button)}</button></div></dialog>` : ""}
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;

document.getElementById("app").innerHTML =
  header() + `<main id="main">` + hero() + advisor() + solutions() + calculatorSection(agent) + finderSec() + how() + why() + statsBanner() + takaful() + plans() + platinum() + productRange() + testimonials() + ctaBand("Not sure which plan fits your family?", "Talk it through with " + firstName + ". It's free, and there's no obligation.", "Not sure yet") + premium() + education() + faqSec() + policyholder() + contactSec() + `</main>` + footer();

/* ======================= BEHAVIOUR ======================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove("show"), 2600);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast("Message copied"); }
  catch {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast("Message copied"); } catch { toast("Copy failed — select the text manually"); }
    ta.remove();
  }
}

/* --- Mobile menu --- */
const menuBtn = $("#menu-btn"), nav = $("#site-nav");
function setMenu(open) {
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  if (open) nav.style.top = document.querySelector(".site-header").getBoundingClientRect().bottom + "px";
  nav.classList.toggle("open", open);
  document.body.classList.toggle("no-scroll", open);
}
menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
matchMedia("(min-width: 1000px)").addEventListener("change", (m) => m.matches && setMenu(false));

/* --- Sticky header shadow --- */
const hdr = $(".site-header");
const onScroll = () => { hdr.classList.toggle("scrolled", scrollY > 8); };
addEventListener("scroll", onScroll, { passive: true }); onScroll();

/* --- Reveal + active nav --- */
if (!reduceMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js-reveal");
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));
}
if ("IntersectionObserver" in window) {
  const links = new Map($$(".nav-links ul a").map((a) => [a.getAttribute("href").slice(1), a]));
  const so = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && links.has(e.target.id)) {
      links.forEach((a) => a.removeAttribute("aria-current"));
      links.get(e.target.id).setAttribute("aria-current", "true");
    }
  }), { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
}

/* --- Accordion --- */
$$(".acc-btn").forEach((b) => b.addEventListener("click", () => {
  const open = b.getAttribute("aria-expanded") === "true";
  b.setAttribute("aria-expanded", String(!open));
  b.closest(".acc-item").classList.toggle("open", !open);
}));

/* --- FAQ search + topic filter --- */
(() => {
  const list = $("#faq-list"), q = $("#faq-q"), empty = $("#faq-empty");
  if (!list || !q) return;
  let cat = "";
  const apply = () => {
    const term = q.value.trim().toLowerCase();
    let shown = 0;
    $$(".acc-item", list).forEach((it) => {
      const ok = (!cat || it.dataset.cat === cat) && (!term || it.dataset.text.includes(term));
      it.hidden = !ok;
      if (ok) shown++;
    });
    empty.hidden = shown > 0;
  };
  q.addEventListener("input", apply);
  $("#faq-cats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    cat = b.dataset.cat;
    $$(".faq-cat").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    apply();
  });
})();

/* --- Articles dialog --- */
const dlg = $("#article-dialog");
function openArticle(id) {
  const a = articles.find((x) => x.id === id); if (!a) return;
  $("#dlg-body").innerHTML = `<span class="chip">${esc(a.tag)}</span><h2 id="dlg-title">${esc(a.title)}</h2>${a.body.map((p) => `<p>${esc(p)}</p>`).join("")}
    <p class="src">Source: ${ext(a.source.url, esc(a.source.label))}</p>
    <p class="fine">Educational information only; not advice or an offer. Verify details with State Life.</p>
    <div class="btn-row"><button class="btn btn-primary" data-discuss="${esc(a.title)}" data-close>Discuss this with ${esc(firstName)}</button><button class="btn btn-ghost" data-close>Close</button></div>`;
  dlg.showModal();
  document.body.classList.add("no-scroll");
}
dlg.addEventListener("close", () => document.body.classList.remove("no-scroll"));
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

/* --- Delegated clicks: articles, discuss, close --- */
document.addEventListener("click", (e) => {
  const art = e.target.closest("[data-article]"); if (art) return openArticle(art.dataset.article);
  const dis = e.target.closest("[data-discuss]");
  if (dis) {
    const topic = dis.dataset.discuss;
    const sel = $("#f-interest");
    if (![...sel.options].some((o) => o.text === topic)) sel.add(new Option(topic, topic));
    sel.value = topic;
    if (dlg.open) dlg.close();
    $("#contact").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    setTimeout(() => $("#f-name").focus({ preventScroll: true }), reduceMotion ? 0 : 500);
  }
  if (e.target.closest("[data-close]") && dlg.open) dlg.close();
});

/* --- Message result block (shared by form + finder) --- */
function resultBlock(message, { heading, note } = {}) {
  const link = hasWA ? waLink(agent.whatsapp, message) : "";
  return `
  ${heading ? `<h3>${heading}</h3>` : ""}
  ${note ? `<p>${note}</p>` : ""}
  <textarea class="msg-prev" aria-label="Prepared message" readonly rows="6">${esc(message)}</textarea>
  <div class="btn-row">
    ${hasWA
      ? `<a class="btn btn-wa" href="${link}" target="_blank" rel="noopener noreferrer">${waIcon} Open in WhatsApp</a>`
      : `<button class="btn btn-wa" type="button" disabled aria-disabled="true" title="Advisor WhatsApp number not configured yet">${waIcon} WhatsApp unavailable in demo</button>`}
    <button class="btn btn-ghost btn-copy" type="button" data-copy>Copy message</button>
  </div>
  ${hasWA ? "" : `<p class="fine"><strong>Demo notice:</strong> no advisor number is configured, so nothing has been sent or stored. Copy the message to use it later.</p>`}`;
}
document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-copy]");
  if (c) copyText(c.closest(".result, .finder-result").querySelector(".msg-prev").value);
});

/* --- Contact form --- */
const form = $("#contact-form");
const setErr = (id, msg) => {
  const input = $("#f-" + id), err = $("#e-" + id);
  err.textContent = msg || "";
  input.setAttribute("aria-invalid", msg ? "true" : "false");
  if (msg) input.setAttribute("aria-describedby", "e-" + id); else input.removeAttribute("aria-describedby");
  return !msg;
};
const validators = {
  name: () => setErr("name", validName($("#f-name").value) ? "" : "Please enter your name (letters only, at least 2)."),
  phone: () => setErr("phone", normalisePkMobile($("#f-phone").value) ? "" : "Enter a valid Pakistani mobile number, e.g. 0300 1234567."),
  interest: () => setErr("interest", $("#f-interest").value ? "" : "Please choose what you'd like to discuss."),
};
Object.entries(validators).forEach(([k, fn]) => $("#f-" + k).addEventListener("blur", fn));
Object.keys(validators).forEach((k) => $("#f-" + k).addEventListener("input", () => $("#f-" + k).getAttribute("aria-invalid") === "true" && validators[k]()));

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const ok = Object.values(validators).map((fn) => fn()).every(Boolean);
  if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }
  const btn = $("#f-submit");
  track("act_form");
  btn.classList.add("loading"); btn.disabled = true;
  setTimeout(() => {
    const msg = [
      `Assalam-o-Alaikum ${agent.name},`,
      `I'd like a free consultation.`,
      `Name: ${$("#f-name").value.trim()}`,
      `Mobile: ${normalisePkMobile($("#f-phone").value)}`,
      `Interested in: ${$("#f-interest").value}`,
      $("#f-time").value ? `Best time: ${$("#f-time").value}` : null,
      $("#f-msg").value.trim() ? `Message: ${$("#f-msg").value.trim()}` : null,
    ].filter(Boolean).join("\n");
    const out = $("#form-result");
    out.hidden = false;
    out.innerHTML = resultBlock(msg, {
      heading: hasWA ? "Your message is ready" : "Inquiry prepared (demo)",
      note: hasWA ? "Review it, then open WhatsApp to send it to " + esc(firstName) + "." : "This demo isn't connected to an advisor number, so nothing was delivered.",
    });
    btn.classList.remove("loading"); btn.disabled = false;
    out.focus();
  }, 500);
});

/* --- Plan finder wizard --- */
const state = { step: 0, goal: null, age: null, budget: null, contact: null };
const goalDesc = {
  protect: "Think through cover for the people who depend on you",
  education: "Prepare for school, college and milestone costs",
  save: "Build a long-term, disciplined fund",
  retire: "Plan ahead for your later years",
  takaful: "Shariah-compliant, cooperative protection",
};
const goalQs = {
  protect: ["How long would the cover last, and which riders are optional?", "What would my nominee receive, and how is it paid?", "Which benefits are fixed and which depend on bonuses or fund values?"],
  education: ["How does the contribution term line up with my child's age?", "What happens to future contributions if the payer passes away?", "How and when are benefits paid at maturity?"],
  save: ["How are my contributions allocated, and what charges apply?", "How flexible is the plan if my income changes?", "Which parts are guaranteed and which depend on fund performance?"],
  retire: ["At what age does the plan mature, and how is the benefit received?", "What entry-age and term limits apply?", "Can contributions be adjusted over time?"],
  takaful: ["How does the Takaful fund work and who manages it?", "How is any surplus treated?", "Which Shariah-compliant plans match my goal?"],
};
const contactIcons = { "WhatsApp message": "chat", "Phone call": "phone", Email: "mail" };
const steps = [
  { key: "goal", label: "Your goal", q: "What is your main financial goal?", kind: "goal", opts: finder.goals.map((g) => ({ id: g.id, label: g.label, icon: g.icon, desc: goalDesc[g.id] })) },
  { key: "age", label: "Age group", q: "Select your age group.", kind: "pill", opts: finder.ages.map((a) => ({ id: a, label: a })) },
  { key: "budget", label: "Annual budget", q: "What annual budget range are you considering?", kind: "row", opts: finder.budgets.map((a) => ({ id: a, label: a })), note: "Some plans have minimum contributions above the lowest ranges. Check the official brochure." },
  { key: "contact", label: "Guidance", q: "How would you like to receive guidance?", kind: "goal c3", opts: finder.contact.map((a) => ({ id: a, label: a, icon: contactIcons[a] })) },
];
const fapp = $("#finder-app");
const labelOf = (key, val) => (key === "goal" ? finder.goals.find((g) => g.id === val)?.label : val);

function updateSide() {
  $$(".f-steps li").forEach((li, i) => {
    li.classList.toggle("done", i < state.step);
    li.classList.toggle("active", i === state.step);
    if (i === state.step) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
  });
}

function renderFinder(focus = true) {
  updateSide();
  if (state.step >= steps.length) return renderSummary();
  const s = steps[state.step];
  const chips = steps.slice(0, state.step).map((p) => `<span class="f-chip">${esc(labelOf(p.key, state[p.key]))}</span>`).join("");
  fapp.innerHTML = `
  <div class="f-progress" role="progressbar" aria-valuemin="1" aria-valuemax="4" aria-valuenow="${state.step + 1}" aria-label="Step ${state.step + 1} of 4"><span style="width:${((state.step + 1) / 4) * 100}%"></span></div>
  <div class="f-body">
    <p class="f-step">Step ${state.step + 1} of 4 · ${s.label}</p>
    ${chips ? `<div class="f-chips">${chips}</div>` : ""}
    <fieldset class="f-fieldset"><legend id="f-q" tabindex="-1">${s.q}</legend>
      <div class="f-opts f-${s.kind}">
        ${s.opts.map((o) => `<label class="f-opt"><input type="radio" name="${s.key}" value="${esc(o.id)}" ${state[s.key] === o.id ? "checked" : ""}/><span class="f-o">${o.icon ? `<i class="f-oi">${icon(o.icon)}</i>` : ""}<span class="f-t"><b>${esc(o.label)}</b>${o.desc ? `<small>${esc(o.desc)}</small>` : ""}</span><em class="f-tick">${icon("check", "ic-sm")}</em></span></label>`).join("")}
      </div>
      ${s.note ? `<p class="fine">${s.note}</p>` : ""}
    </fieldset>
    <div class="f-nav">
      ${state.step > 0 ? `<button class="btn btn-ghost" type="button" data-prev>${icon("back")} Back</button>` : "<span></span>"}
      <button class="btn btn-primary" type="button" data-next ${state[s.key] ? "" : "disabled"}>${state.step === 3 ? "See my summary" : "Next"} ${icon("arrow")}</button>
    </div>
  </div>`;
  if (focus) $("#f-q").focus({ preventScroll: true });
}

let viaPointer = false, advanceTimer = null;
fapp.addEventListener("pointerdown", (e) => { viaPointer = !!e.target.closest(".f-opt"); });
fapp.addEventListener("change", (e) => {
  if (!e.target.matches("input[type=radio]")) return;
  state[e.target.name] = e.target.value;
  $("[data-next]", fapp).disabled = false;
  if (viaPointer) {   // tap/click auto-advances; keyboard users use the Next button
    viaPointer = false;
    const at = state.step;
    clearTimeout(advanceTimer);
    advanceTimer = setTimeout(() => { if (state.step === at) { state.step++; renderFinder(); } }, 320);
  }
});
fapp.addEventListener("click", (e) => {
  if (e.target.closest("[data-next]") && state[steps[state.step].key]) { clearTimeout(advanceTimer); state.step++; renderFinder(); }
  else if (e.target.closest("[data-prev]")) { clearTimeout(advanceTimer); state.step--; renderFinder(); }
  else if (e.target.closest("[data-restart]")) { Object.assign(state, { step: 0, goal: null, age: null, budget: null, contact: null }); renderFinder(); }
  else if (e.target.closest("[data-finder-discuss]")) {
    const g = finder.goals.find((x) => x.id === state.goal);
    const sel = $("#f-interest");
    if (![...sel.options].some((o) => o.text === g.topic)) sel.add(new Option(g.topic, g.topic));
    sel.value = g.topic;
    $("#f-msg").value = `Plan finder: age ${state.age}, budget ${state.budget}, prefer ${state.contact}.`;
    $("#contact").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }
});

function renderSummary() {
  const g = finder.goals.find((x) => x.id === state.goal);
  const plan = takafulPlans.find((p) => g.plan && p.url.endsWith(g.plan));
  const message = [
    `Assalam-o-Alaikum ${agent.name},`,
    `I used the plan finder on your website and would like to discuss:`,
    `• Goal: ${g.label}`,
    `• Age group: ${state.age}`,
    `• Annual budget: ${state.budget}`,
    `• Preferred guidance: ${state.contact}`,
    `Please share the official product information.`,
  ].join("\n");
  const chips = [g.label, state.age, state.budget, state.contact].map((c) => `<span class="f-chip">${esc(c)}</span>`).join("");
  fapp.innerHTML = `
  <div class="f-progress" role="progressbar" aria-valuemin="1" aria-valuemax="4" aria-valuenow="4" aria-label="All steps complete"><span style="width:100%"></span></div>
  <div class="f-body finder-result">
    <div class="res-head"><span class="res-badge">${icon("check")}</span><div><p class="f-step">Your starting point</p><h3>Topic to discuss: <span class="grad-dark">${esc(g.topic)}</span></h3></div></div>
    <div class="f-chips">${chips}</div>
    <div class="res-qs"><h4>Questions worth asking</h4><ol>${goalQs[g.id].map((q) => `<li>${esc(q)}</li>`).join("")}</ol>
      ${plan ? `<p class="fine">Related official page: ${ext(plan.url, esc(plan.name))}</p>` : ""}</div>
    <p class="fine"><strong>Educational tool only.</strong> This is not an official policy recommendation, and no eligibility or premium is implied. Plan details and suitability must be confirmed with State Life documents.</p>
    <div class="res-msg"><h4>Your message to ${esc(firstName)}</h4>${resultBlock(message, {})}</div>
    <div class="btn-row"><button class="btn btn-primary" type="button" data-finder-discuss>Continue in consultation form</button><button class="btn btn-ghost" type="button" data-restart>Start over</button></div>
  </div>`;
  fapp.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
}
renderFinder(false);
document.addEventListener("click", (e) => {
  const g = e.target.closest("[data-hero-goal]");
  if (!g) return;
  Object.assign(state, { goal: g.dataset.heroGoal, step: 1 });
  renderFinder(false);
  $("#finder").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  setTimeout(() => $("#f-q")?.focus({ preventScroll: true }), reduceMotion ? 0 : 600);
});
// hide mobile bar over the contact section / open menu
const mbar = $("#mbar");
if (mbar && "IntersectionObserver" in window) new IntersectionObserver(([en]) => mbar.classList.toggle("hide", en.isIntersecting), { threshold: 0.15 }).observe($("#contact"));

/* --- Smooth anchors with sticky offset handled in CSS (scroll-margin) --- */
if (!reduceMotion) document.documentElement.style.scrollBehavior = "smooth";

/* --- Demo notice pop-up (every visit while demoMode) --- */
const demoDlg = $("#demo-dialog");
if (demoDlg && new URLSearchParams(location.search).get("notice") !== "0") {
  demoDlg.addEventListener("close", () => document.body.classList.remove("no-scroll"));
  $("#demo-ok").addEventListener("click", () => demoDlg.close());
  demoDlg.addEventListener("cancel", () => {}); // Esc still closes
  demoDlg.showModal();
  demoDlg.scrollTop = 0; demoDlg.firstElementChild.scrollTop = 0; // open at the top so the photo is visible
  document.body.classList.add("no-scroll");
}

/* --- Stats count-up (final values are already in the HTML) --- */
const counters = $$("[data-count]");
if (!reduceMotion && "IntersectionObserver" in window && counters.length) {
  const co = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    co.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    el.textContent = "0";
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  counters.forEach((c) => co.observe(c));
}

/* --- Product carousel --- */
(() => {
  const track = $("#car-track"); if (!track) return;
  const prev = $(".car-prev"), next = $(".car-next"), dotsEl = $("#car-dots");
  const cards = $$(".pcard", track);
  const perView = () => Math.max(1, Math.round(track.clientWidth / cards[0].getBoundingClientRect().width));
  const pages = () => Math.max(1, Math.ceil(cards.length / perView()));
  const step = () => cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 20);
  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
    const n = pages();
    if (dotsEl.children.length !== n) dotsEl.innerHTML = Array.from({ length: n }, () => "<span></span>").join("");
    const idx = Math.min(n - 1, Math.round((track.scrollLeft / Math.max(1, max)) * (n - 1)));
    [...dotsEl.children].forEach((d, i) => d.classList.toggle("on", i === idx));
  };
  const go = (dir) => track.scrollBy({ left: dir * step() * perView(), behavior: reduceMotion ? "auto" : "smooth" });
  prev.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));
  track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  });
  addEventListener("resize", update);
  update();
})();

/* --- WhatsApp greeting bubble + demo-safe pill --- */
(() => {
  const bubble = $("#wa-bubble"), pill = $("#wa-pill");
  if (!bubble || !pill) return;
  let closed = false;
  try { closed = sessionStorage.getItem("wa-bubble-closed") === "1"; } catch {}
  $("#wa-x").addEventListener("click", () => {
    bubble.hidden = true; closed = true;
    try { sessionStorage.setItem("wa-bubble-closed", "1"); } catch {}
  });
  const tryShow = () => {
    if (closed) return;
    if (document.getElementById("demo-dialog")?.open) return setTimeout(tryShow, 800);
    bubble.hidden = false;
  };
  setTimeout(tryShow, 3500);
  if (pill.hasAttribute("data-wa-demo")) pill.addEventListener("click", (e) => {
    e.preventDefault();
    toast("Demo: WhatsApp number isn't connected yet. Use the form below.");
    $("#contact").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
})();

/* --- Policy illustration tool --- */
initCalculator(agent, { track, copyText });

/* --- Engagement tracking (only active on personalised lead links) --- */
startTracking();
