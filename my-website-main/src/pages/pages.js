import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Clock3, Instagram, MapPin, Menu, Moon, Sun, Users, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import * as THREE from "three";
import "./pages.css";
import { BudgetFilter, DetailModal, EnquiryStatus, StatusTag, StudioContact, WhatsAppLink, clickable, useEnquiryForm } from "@/components/Details";
import { STUDIO, inBudget, dateParts, eventWhatsApp, formatDate, formatPrice, paintingWhatsApp } from "@/constants/studio";
import { useArtists, useEvents, usePaintings } from "@/lib/api";
import { HeartButton, Wishlist } from "@/components/Wishlist";
import { BrandLogo } from "@/components/Logo";
import { PAINTINGS } from "@/data";

export function ThemeToggle({ dark, onToggle }) {
  return <button className="theme-toggle" onClick={onToggle} data-testid="theme-toggle-button" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>{dark ? <Sun size={14} /> : <Moon size={14} />}</button>;
}

export function PageHeader({ dark, onToggle, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigateLink = (event, href) => {
    event.preventDefault();
    setMenuOpen(false);
    if (href.startsWith("/")) {
      onNavigate(href);
    } else {
      onNavigate("/");
      window.setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: "smooth" }), 120);
    }
  };
  return <header className="nav" data-testid="site-navigation"><BrandLogo href="#home" onClick={(event) => { event.preventDefault(); onNavigate("/"); }} testId="page-brand-logo" /><nav className={menuOpen ? "nav-open" : ""}>{[["Home", "/"], ["Collection", "/collection"], ["Our story", "/our-story"], ["Artists", "/artists"], ["Events", "/events"], ["Vendors", "/vendors"], ["Visit us", "/contact"], ["Admin", "/admin"]].map(([label, href]) => <a key={label} href={href} onClick={(event) => navigateLink(event, href)} data-testid={`nav-${label.replace(" ", "-")}`}>{label}</a>)}<button className="nav-inquire" onClick={() => { setMenuOpen(false); onNavigate("/enquire"); }} data-testid="nav-enquire-button">Enquire <ArrowUpRight size={15} /></button><ThemeToggle dark={dark} onToggle={onToggle} /></nav><button className="menu-btn" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"}>{menuOpen ? <X /> : <Menu />}</button></header>;
}

const PageIntro = ({ number, eyebrow, title, children }) => <section className="page-intro"><p className="eyebrow">{number} — {eyebrow}</p><h1>{title}</h1>{children && <p className="page-intro-copy">{children}</p>}</section>;

export function GalleryPage({ paintings, onNavigate }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All works");
  const [budget, setBudget] = useState("any");
  const categories = ["All works", ...new Set(paintings.map((p) => p.category))];
  const list = paintings.filter((p) => inBudget(p, budget) && (filter === "All works" || p.category === filter) && `${p.title} ${p.artist} ${p.category}`.toLowerCase().includes(query.toLowerCase()));
  const minPrice = paintings.length ? Math.min(...paintings.map((work) => work.price)) : 0;
  const maxPrice = paintings.length ? Math.max(...paintings.map((work) => work.price)) : 0;

  return <>
    <section className="collection-hero">
      <div className="collection-hero-copy">
        <p className="eyebrow">The collection <span>—</span> Original works</p>
        <h1>Art to<br /><em>live with.</em></h1>
        <p className="collection-hero-description">A considered edit of original paintings, chosen for their texture, character and the stories held in every mark.</p>
        <a className="collection-hero-link" href="#collection-catalog">Explore the works <ArrowUpRight size={16} /></a>
        <div className="collection-hero-index"><span>01</span><span>Collected with intention</span></div>
      </div>
      <div className="collection-hero-art">
        <img src="/collection-hero.png" alt="A richly textured abstract painting in a quiet gallery studio" />
        <span className="collection-art-label"><small>Collection study</small><strong>Material<br />in motion</strong><small>Texture · tone · gesture</small></span>
        <span className="collection-art-mark">R.</span>
      </div>
    </section>
    <section className="collection-overview" aria-label="About this collection">
      <div className="collection-overview-intro"><p className="eyebrow">A closer look</p><h2>Find the piece<br /><em>that feels like you.</em></h2></div>
      <div className="collection-overview-copy"><p>Each work is selected as an original: distinct in material, mood and point of view. Explore by category or budget, then open a piece to see its full story and details.</p><div className="collection-stat-row"><div><strong>{String(paintings.length).padStart(2, "0")}</strong><span>Original works</span></div><div><strong>{String(new Set(paintings.map((work) => work.category)).size).padStart(2, "0")}</strong><span>Art forms</span></div><div><strong>{paintings.length ? `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}` : "—"}</strong><span>Price range</span></div></div></div>
    </section>
    <section id="collection-catalog" className="page-content gallery-page collection-catalog">
      <div className="collection-catalog-heading"><div><p className="eyebrow">Browse the edit</p><h2>Available works</h2></div><p>{list.length} {list.length === 1 ? "piece" : "pieces"} shown</p></div>
      <div className="gallery-controls"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search titles, artists or styles" aria-label="Search collection" data-testid="page-gallery-search" /><div>{categories.map((category) => <button className={filter === category ? "selected-filter" : ""} key={category} onClick={() => setFilter(category)} data-testid={`page-filter-${category.toLowerCase().replaceAll(" ", "-")}`}>{category}</button>)}</div></div>
      <div className="collection-budget-row"><p>Refine by budget</p><BudgetFilter value={budget} onChange={setBudget} /></div>
      <div className="full-gallery-grid">{list.map((work, index) => <motion.article key={work.id} className="gallery-work" data-testid={`page-work-${work.id}`} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .07 }}><button className="gallery-work-image" onClick={() => onNavigate(`/collection/${work.slug}`)} data-testid={`page-work-open-${work.id}`} aria-label={`View details of ${work.title}`}><img src={work.image} alt={`${work.title} by ${work.artist}`} /><span>{String(index + 1).padStart(2, "0")}</span><StatusTag painting={work} className="status-on-image" /></button><div className="gallery-work-meta"><div><h3>{work.title}</h3><p>{work.artist} · {work.category}</p></div><strong>{formatPrice(work.price)}</strong></div><div className="card-actions"><button className="mini-link" onClick={() => onNavigate(`/collection/${work.slug}`)} data-testid={`page-work-details-${work.id}`}>View details <ArrowUpRight size={14} /></button><WhatsAppLink className="wa-mini" href={paintingWhatsApp(work)} testId={`page-work-whatsapp-${work.id}`}>WhatsApp enquiry</WhatsAppLink><HeartButton painting={work} testId={`page-work-save-${work.id}`} /></div></motion.article>)}</div>
      {!list.length && <p className="page-empty" data-testid="page-gallery-empty">No works match these filters. Try another category or budget.</p>}
    </section>
    <section className="collection-notes"><div><span>01</span><h3>One of one</h3><p>Every listing represents an individual work, with its own materials, scale and point of view.</p></div><div><span>02</span><h3>Know the details</h3><p>Medium, dimensions, year and availability are shown with each piece to help you choose with confidence.</p></div><div><span>03</span><h3>Take a closer look</h3><p>Open any work for its full description and story, or ask the studio a question directly.</p></div></section>
  </>;
}

function ArtworkPage({ work, onNavigate }) {
  if (!work) return <section className="artwork-not-found"><p className="eyebrow">The collection</p><h1>This piece isn’t here.</h1><button className="dark-button" onClick={() => onNavigate("/collection")}>Back to the collection <ArrowUpRight size={15} /></button></section>;
  return <section className="artwork-page">
    <button className="artwork-back" onClick={() => onNavigate("/collection")}><ArrowUpRight size={14} /> Back to collection</button>
    <div className="artwork-layout">
      <figure className="artwork-image"><img src={work.image} alt={`${work.title} by ${work.artist}`} /><StatusTag painting={work} className="status-on-image" /></figure>
      <div className="artwork-copy">
        <p className="eyebrow">{work.category} · {work.year}</p>
        <h1>{work.title}</h1>
        <p className="artwork-artist">A work by {work.artist}</p>
        <p className="artwork-description">{work.description}</p>
        {work.story && <div className="artwork-story"><p className="eyebrow">The story behind the work</p><p>{work.story}</p></div>}
        <dl className="artwork-facts"><div><dt>Medium</dt><dd>{work.medium}</dd></div><div><dt>Size</dt><dd>{work.size}</dd></div><div><dt>Year</dt><dd>{work.year}</dd></div><div><dt>Availability</dt><dd>{work.status === "sold" ? "Sold" : "Available"}</dd></div></dl>
        <div className="artwork-actions"><strong>{formatPrice(work.price)}</strong><HeartButton painting={work} testId={`artwork-save-${work.id}`} /><WhatsAppLink className="dark-button" href={paintingWhatsApp(work)} testId="artwork-enquire-button">Enquire about this work <ArrowUpRight size={15} /></WhatsAppLink></div>
      </div>
    </div>
  </section>;
}

export function OurStoryPage({ onNavigate }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [sceneTilt, setSceneTilt] = useState({ x: 0, y: 0 });
  const [storyPlaying, setStoryPlaying] = useState(false);
  const maleAudioRef = useRef(null);
  const femaleAudioRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const storySlides = [
    { label: "Material", title: "Begin with the surface.", copy: "Paper, pigment and linen each bring their own character to the work.", image: "/story-01.jpg", alt: "Pigments, brushes and a work in progress on an artist's studio table" },
    { label: "The mark", title: "Leave room for the hand.", copy: "A scrape, a softened edge, a layer left visible: process becomes part of the piece.", image: "/story-02.jpg", alt: "Close view of layered blue and clay pigment across textured linen" },
    { label: "The pause", title: "Make space to feel.", copy: "Art can bring a quieter rhythm and a new point of focus to the rooms we live in.", image: "/story-03.jpg", alt: "A small abstract painting in a softly lit gallery corner" },
    { label: "Gesture", title: "Follow the movement.", copy: "A single tool can change the pace, edge and energy of a painting.", image: "/story-04.jpg", alt: "A palette knife applying blue pigment to a textured canvas" },
    { label: "Paper", title: "Let the material speak.", copy: "Handmade sheets carry soft edges and small variations that make each study its own.", image: "/story-05.jpg", alt: "Deckled handmade paper with pigment studies and bowls of colour" },
    { label: "The table", title: "Keep curiosity close.", copy: "Brushes, colour tests and works in progress all belong to the making of a piece.", image: "/story-06.jpg", alt: "Paint brushes and a palette arranged on a sunlit studio table" },
    { label: "Pigment", title: "Start with the colour.", copy: "Earthy pigments are ground and mixed until their character comes through.", image: "/story-07.jpg", alt: "Mineral pigments being ground in a stone mortar" },
    { label: "Texture", title: "Notice what remains.", copy: "Raised ridges and scraped layers preserve the decisions made along the way.", image: "/story-08.jpg", alt: "Macro detail of layered pigment and linen texture" },
    { label: "Gathering", title: "Bring works together.", copy: "A collection takes shape through the way distinct works sit in conversation.", image: "/story-09.jpg", alt: "Several original abstract works arranged together in a studio" },
    { label: "Studies", title: "Look again, then choose.", copy: "Small studies help reveal a palette, a rhythm and the direction a work may take.", image: "/story-10.jpg", alt: "A row of small abstract pigment studies pinned to a studio wall" },
  ];
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => setActiveSlide((index) => (index + 1) % storySlides.length), 5200);
    return () => window.clearInterval(timer);
  }, []);
  const changeSlide = (step) => setActiveSlide((index) => (index + step + storySlides.length) % storySlides.length);
  const tiltScene = (event) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    setSceneTilt({ x: ((event.clientY - bounds.top) / bounds.height - .5) * -8, y: ((event.clientX - bounds.left) / bounds.width - .5) * 10 });
  };
  const toggleStoryAudio = async () => {
    const tracks = [femaleAudioRef.current, maleAudioRef.current].filter(Boolean);
    if (storyPlaying) {
      tracks.forEach((track) => track.pause());
      setStoryPlaying(false);
      return;
    }
    tracks.forEach((track) => { track.currentTime = 0; });
    try {
      await Promise.all(tracks.map((track) => track.play()));
      setStoryPlaying(true);
    } catch {
      tracks.forEach((track) => track.pause());
      setStoryPlaying(false);
    }
  };

  return <div className="our-story-page">
    <section className="story-carousel-intro">
      <div className="story-carousel-heading"><p className="eyebrow">A studio point of view <span>—</span> Our story</p><h1>Made in<br /><em>the noticing.</em></h1><p>Move through the details that shape a Rachivyora work: its material, the hand behind it and the feeling it leaves in a space.</p></div>
      <div className="story-carousel" aria-label="The Rachivyora story">
        <div className="story-carousel-stage" aria-live="polite">{storySlides.map((slide, index) => {
          const distance = (index - activeSlide + storySlides.length) % storySlides.length;
          const offset = distance === 0 ? 0 : distance <= storySlides.length / 2 ? 1 : -1;
          const visible = distance === 0 || distance === 1 || distance === storySlides.length - 1;
          return <button key={slide.label} className={`story-carousel-card ${offset === 0 ? "story-carousel-card-active" : ""} ${visible ? "" : "story-carousel-card-hidden"}`} style={{ "--story-x": offset === 0 ? "0%" : offset > 0 ? "76%" : "-76%", "--story-rotate": offset > 0 ? "-20deg" : "20deg", "--story-depth": offset === 0 ? "60px" : "-90px", "--story-mobile-depth": offset === 0 ? "40px" : "-60px", "--story-scale": offset === 0 ? "1" : ".84", zIndex: offset === 0 ? 3 : 1 }} onClick={() => setActiveSlide(index)} aria-label={`Show ${slide.label}: ${slide.title}`} aria-current={offset === 0 ? "true" : undefined} aria-hidden={!visible} tabIndex={visible ? 0 : -1}>
            <img src={slide.image} alt={slide.alt} loading={visible ? "eager" : "lazy"} decoding="async" />
            <span className="story-slide-copy"><small>{String(index + 1).padStart(2, "0")} / {String(storySlides.length).padStart(2, "0")} · {slide.label}</small><strong>{slide.title}</strong><span>{slide.copy}</span></span>
          </button>;
        })}</div>
        <div className="story-carousel-controls"><button onClick={() => changeSlide(-1)} aria-label="Previous story slide"><ArrowLeft size={17} /></button><div className="story-carousel-dots">{storySlides.map((slide, index) => <button key={slide.label} className={activeSlide === index ? "story-dot-active" : ""} onClick={() => setActiveSlide(index)} aria-label={`Show slide ${index + 1}`} aria-current={activeSlide === index ? "true" : undefined} />)}</div><button onClick={() => changeSlide(1)} aria-label="Next story slide"><ArrowRight size={17} /></button><span className="story-carousel-count">{String(activeSlide + 1).padStart(2, "0")} <i>/</i> {String(storySlides.length).padStart(2, "0")}</span></div>
      </div>
    </section>
    <motion.section className="story-page-making" initial={reduceMotion ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: reduceMotion ? 0 : .7 }} viewport={{ once: true, amount: .2 }}>
      <div className="story-making-copy">
        <motion.p className="eyebrow" initial={reduceMotion ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .5 }} viewport={{ once: true }}>Behind the work <span>—</span> The making</motion.p>
        <motion.h2 initial={reduceMotion ? false : { opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .75, delay: reduceMotion ? 0 : .1, ease: [.22, 1, .36, 1] }} viewport={{ once: true }}>A painting is built<br />one choice at a <em>time.</em></motion.h2>
        <p className="story-making-intro">It starts with a surface and a feeling. From there, the artist works in layers — adding, waiting, scraping back and finding the next mark.</p>
        <div className="story-making-steps">
          <article><span>01</span><div><h3>Prepare the ground</h3><p>Choose a surface and give the first layer its texture.</p></div></article>
          <article><span>02</span><div><h3>Find the palette</h3><p>Mix colour until the tones begin to speak to each other.</p></div></article>
          <article><span>03</span><div><h3>Build the feeling</h3><p>Let each mark answer the last, until the work feels complete.</p></div></article>
        </div>
      </div>
      <div className="story-making-visual" onPointerMove={tiltScene} onPointerLeave={() => setSceneTilt({ x: 0, y: 0 })}>
        <div className="story-making-orbit story-making-orbit-one" /><div className="story-making-orbit story-making-orbit-two" />
        <motion.div className="story-making-caption" initial={reduceMotion ? false : { opacity: 0, x: 18 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: reduceMotion ? 0 : .6, delay: reduceMotion ? 0 : .35 }} viewport={{ once: true }}><span>Rachivyora studio</span><small>In the making · 01—03</small></motion.div>
        <img className="story-making-figure" src="/artist-at-easel.png" alt="A three-dimensional artist painting at an easel with palette and pigment" style={{ transform: `perspective(1200px) rotateX(${sceneTilt.x}deg) rotateY(${sceneTilt.y}deg)` }} />
        <div className="story-making-plinth" />
        <span className="story-making-stamp">A work<br />in progress</span>
      </div>
    </motion.section>
    <section className="story-page-practice">
      <div className="story-practice-heading"><p className="eyebrow">Our point of view</p><h2>Good work starts<br /><em>with looking.</em></h2><p>We follow the choices that make a piece its own — the mark that stays, the pigment that settles, the surface that asks for a second look.</p></div>
      <div className="story-practice-steps">
        <article><span>01</span><div><h3>Notice the material</h3><p>Canvas, linen, paper and earth each bring a different character. We make room for those differences.</p></div></article>
        <article><span>02</span><div><h3>Value the hand</h3><p>Small variations and visible process are part of the work. They make an original feel unmistakably human.</p></div></article>
        <article><span>03</span><div><h3>Choose for feeling</h3><p>We bring works together by the way they speak, not by a single style or rule.</p></div></article>
      </div>
    </section>
    <section className="story-dialogue-section" aria-labelledby="story-dialogue-title">
      <div className="story-dialogue-heading"><p className="eyebrow">A conversation about where it began</p><h2 id="story-dialogue-title">Every work<br />has a <em>beginning.</em></h2><p>Meet the people behind the story of Rachivyora, and hear how a small idea became a home for original art.</p></div>
      <div className="story-dialogue-scene"><div className="story-dialogue-halo" /><img src="/story-dialogue.png" alt="A man and woman face one another beside a painting in a warm art studio" /><span className="story-dialogue-scene-label">A story, shared</span><span className="story-dialogue-scene-index">01 / 01</span></div>
      <div className="story-dialogue-content">
        <div className="story-dialogue-topline"><span>Rachivyora · The beginning</span><span>Hindi · 2 voices</span></div>
        <div className="story-dialogue-lines" aria-label="Hindi conversation about Rachivyora">
          <article className="story-dialogue-line story-dialogue-woman"><span className="story-dialogue-avatar">क</span><div><small>कहानीकार · स्त्री स्वर</small><p>रवींद्र दाहिमा कुमावत ने राचिव्योरा की शुरुआत कैसे की?</p></div></article>
          <article className="story-dialogue-line story-dialogue-man"><span className="story-dialogue-avatar">र</span><div><small>पुरुष स्वर · कहानी</small><p>एक छोटे से विचार से। वे चाहते थे कि हर पेंटिंग में रंगों के साथ उसे बनाने वाले हाथों की कहानी भी हो।</p></div></article>
          <article className="story-dialogue-line story-dialogue-woman"><span className="story-dialogue-avatar">क</span><div><small>कहानीकार · स्त्री स्वर</small><p>क्या ये सफ़र आसान था?</p></div></article>
          <article className="story-dialogue-line story-dialogue-man"><span className="story-dialogue-avatar">र</span><div><small>पुरुष स्वर · कहानी</small><p>नहीं। हर कदम मेहनत से बना। कलाकारों को जोड़ना, हर काम को समझना और अपने सपने पर भरोसा रखना — यही रास्ता था।</p></div></article>
          <article className="story-dialogue-line story-dialogue-woman"><span className="story-dialogue-avatar">क</span><div><small>कहानीकार · स्त्री स्वर</small><p>और आज राचिव्योरा क्या है?</p></div></article>
          <article className="story-dialogue-line story-dialogue-man"><span className="story-dialogue-avatar">र</span><div><small>पुरुष स्वर · कहानी</small><p>मौलिक कला और कलाकारों की कहानियों के लिए एक जगह। हर पेंटिंग अपनी अलग पहचान और एहसास के साथ।</p></div></article>
          <article className="story-dialogue-line story-dialogue-woman"><span className="story-dialogue-avatar">क</span><div><small>कहानीकार · स्त्री स्वर</small><p>अब इस कहानी का अगला हिस्सा कौन लिखेगा?</p></div></article>
          <article className="story-dialogue-line story-dialogue-man"><span className="story-dialogue-avatar">र</span><div><small>पुरुष स्वर · कहानी</small><p>शायद आप। राचिव्योरा — हर काम के पीछे एक कहानी।</p></div></article>
        </div>
        <div className="story-dialogue-actions"><button className="story-dialogue-play" onClick={toggleStoryAudio} aria-pressed={storyPlaying}><span className={storyPlaying ? "story-dialogue-pause-icon" : "story-dialogue-play-icon"} />{storyPlaying ? "Pause the story" : "Listen to the story"}<span className="story-dialogue-duration">Hindi · 45 sec</span></button><button className="story-dialogue-explore" onClick={() => onNavigate("/collection")}>Find a work that stays <ArrowUpRight size={16} /></button></div>
        <audio ref={femaleAudioRef} src="/story-dialogue-female.wav" preload="metadata" aria-hidden="true" onEnded={() => { maleAudioRef.current?.pause(); setStoryPlaying(false); }} />
        <audio ref={maleAudioRef} src="/story-dialogue-male.wav" preload="metadata" aria-hidden="true" />
      </div>
    </section>
  </div>;
}

export function ArtistsPage({ artists, paintings, onOpen, onNavigate }) {
  const [shayariPlaying, setShayariPlaying] = useState(false);
  const [shayariSpeaker, setShayariSpeaker] = useState(null);
  const [closingWorkIndex, setClosingWorkIndex] = useState(0);
  const maleShayariRef = useRef(null);
  const femaleShayariRef = useRef(null);
  const maleShayari = ["मैने देखा एक चित्र,", "बना था बहुत विचित्र।", "पूछ रहा था मुझसे मित्र,", "क्या है इसमें इतना पवित्र?"];
  const femaleShayari = ["लोगों ने कहा, ज़रा गौर से देखो,", "चेहरों के पीछे छिपे शख़्स को देखो।", "हर तस्वीर की अपनी कहानी होती है,", "कुछ दिखती है आँखों को, कुछ समझनी होती है।"];
  const commissionLink = `https://wa.me/${STUDIO.whatsapp}?text=${encodeURIComponent("Hello Rachivyora, I would like to discuss a painting made around my idea. Could you help me connect with an artist?")}`;
  const toggleShayari = async () => {
    const male = maleShayariRef.current;
    const female = femaleShayariRef.current;
    if (!male || !female) return;
    if (shayariPlaying) {
      male.pause();
      female.pause();
      setShayariPlaying(false);
      return;
    }
    const speaker = shayariSpeaker || "boy";
    if (!shayariSpeaker) {
      male.currentTime = 0;
      female.currentTime = 0;
    }
    setShayariSpeaker(speaker);
    try {
      await (speaker === "boy" ? male : female).play();
      setShayariPlaying(true);
    } catch {
      setShayariPlaying(false);
    }
  };
  const playGirlReply = async () => {
    setShayariSpeaker("girl");
    try {
      await femaleShayariRef.current?.play();
    } catch {
      setShayariPlaying(false);
    }
  };
  const finishShayari = () => { setShayariPlaying(false); setShayariSpeaker(null); };
  return <div className="artists-page">
    <section className="artists-hero">
      <div className="artists-hero-copy"><p className="eyebrow"><span>02</span> The artists · studio conversations</p><h1>Made by hand.<br /><em>Made for you.</em></h1><p>Meet the artists behind each original, see how a painting takes shape, and bring your own idea to the studio.</p><div className="artists-hero-actions"><a href="#artists-directory" className="artists-primary-link">Meet the artists <ArrowUpRight size={16} /></a><a href="#commission-studio" className="artists-secondary-link">How commissions work</a></div><div className="artists-hero-note"><span className="artists-note-mark">R.</span><span>Original works<br />Personal commissions</span></div></div>
      <figure className="artists-hero-image"><img src="/artists-studio.png" alt="An artist presents a painting to visitors gathered in a sunlit studio" /><figcaption><span>Inside the studio</span><span>Ideas meet the artist</span></figcaption><span className="artists-image-stamp">LOOK<br />CLOSER</span></figure>
      <div className="artists-hero-bottom"><span>Thoughtful work, made slowly</span><span>01 — 04 / Artist practice</span></div>
    </section>
    <section className="artists-intro-band"><p>Not just a name beside a painting.</p><p>Meet the person, the process and the work that makes it theirs.</p></section>
    <section id="artists-directory" className="artists-directory">
      <div className="artists-section-heading"><div><p className="eyebrow">The people behind the pieces</p><h2>Your idea.<br /><em>In her hands.</em></h2></div><p>Every painting begins with a conversation. See a visitor bring his idea to the studio and ask an artist to make it by hand.</p></div>
      <figure className="artist-film"><div className={`artist-3d-stage ${shayariSpeaker ? `artist-stage-${shayariSpeaker}` : ""} ${shayariPlaying ? "artist-stage-speaking" : ""}`} aria-label="A 3D boy and girl in an artist's studio"><img className="artist-3d-environment" src="/artist-3d-scene.png" alt="" /><div className="artist-3d-atmosphere" /><div className={`artist-3d-person artist-3d-boy ${shayariSpeaker === "boy" && shayariPlaying ? "is-speaking" : ""}`}><span className="artist-3d-speech-tag">लड़का · कविता</span><img src="/artist-3d-man.png" alt="A 3D animated young man holding a painting and speaking to the artist" /><span className="artist-3d-name">रंगों का मुसाफ़िर</span></div><div className={`artist-3d-person artist-3d-girl ${shayariSpeaker === "girl" && shayariPlaying ? "is-speaking" : ""}`}><span className="artist-3d-speech-tag">लड़की · जवाब</span><img src="/artist-3d-woman.png" alt="A 3D animated woman artist listening and replying" /><span className="artist-3d-name">कलाकार</span></div><div className={`artist-3d-dialogue ${shayariSpeaker ? "dialogue-visible" : ""}`} aria-live="polite"><span>{shayariSpeaker === "girl" ? "लड़की का जवाब" : "लड़के की शायरी"}</span><p>{(shayariSpeaker === "girl" ? femaleShayari : maleShayari).map((line) => <Fragment key={line}><span className="artist-dialogue-line">{line}</span></Fragment>)}</p></div><div className="artist-3d-scene-mark">A conversation<br />in colour</div></div><div className="artist-film-controls"><div><p className="eyebrow">A painting · Two ways of seeing</p><h3>First, he asks.<br /><em>Then, she answers.</em></h3><p>दो कलाकार · एक तस्वीर · दो नज़रिए</p></div><button className="artist-3d-play" onClick={toggleShayari} aria-pressed={shayariPlaying}><span className={shayariPlaying ? "artist-control-pause" : "artist-control-play"} />{shayariPlaying ? "Pause shayari" : shayariSpeaker ? "Continue shayari" : "Listen to their shayari"}<small>Two voices · Hindi</small></button></div><audio ref={maleShayariRef} src="/artist-shayari-male.wav" preload="metadata" onEnded={playGirlReply} aria-hidden="true" /><audio ref={femaleShayariRef} src="/artist-shayari-female.wav" preload="metadata" onEnded={finishShayari} aria-hidden="true" /><details className="artist-film-transcript"><summary>Read the shayari</summary><div><p><strong>लड़का</strong><span>मैने देखा एक चित्र,<br />बना था बहुत विचित्र।<br />पूछ रहा था मुझसे मित्र,<br />क्या है इसमें इतना पवित्र?</span></p><p><strong>लड़की</strong><span>लोगों ने कहा, ज़रा गौर से देखो,<br />चेहरों के पीछे छिपे शख़्स को देखो।<br />हर तस्वीर की अपनी कहानी होती है,<br />कुछ दिखती है आँखों को, कुछ समझनी होती है।</span></p></div></details><figcaption><span>Inside the studio · A painting’s story</span><span>Two 3D speakers · Hindi</span></figcaption></figure>
      <div className="artists-roster">{artists.map((artist, index) => {
        const works = paintings.filter((painting) => painting.artist_id === artist.id);
        return <motion.article className="artist-roster-card" key={artist.id} data-testid={`artist-profile-${artist.id}`} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .16 }} transition={{ duration: .55, delay: index * .08 }}>
          <button className="artist-roster-image" onClick={() => onOpen({ type: "artist", item: artist })} data-testid={`artist-open-${artist.id}`} aria-label={`Open ${artist.name}'s artist profile`}><img src={artist.image} alt={`Artwork by ${artist.name}`} loading="lazy" /><span className="artist-image-number">{String(index + 1).padStart(2, "0")}</span><span className="artist-image-open">Meet the artist <ArrowUpRight size={15} /></span></button>
          <div className="artist-roster-heading"><div><p className="eyebrow">{artist.style}</p><h3>{artist.name}</h3></div><span className="artist-work-count">{String(works.length).padStart(2, "0")} {works.length === 1 ? "work" : "works"}</span></div>
          <p className="artist-roster-bio">{artist.long_bio || artist.bio}</p>
          {works.length > 0 ? <div className="artist-work-strip">{works.map((work) => <button key={work.id} className="artist-work-tile" onClick={() => onOpen({ type: "painting", item: work })} aria-label={`View ${work.title} by ${artist.name}`}><img src={work.image} alt="" loading="lazy" /><span><strong>{work.title}</strong><small>{work.category} · {formatPrice(work.price)}</small></span><ArrowUpRight size={14} /></button>)}</div> : <button className="artist-no-work-link" onClick={() => onOpen({ type: "artist", item: artist })}>Ask about this artist <ArrowUpRight size={14} /></button>}
        </motion.article>;
      })}</div>
    </section>
    <section id="commission-studio" className="artist-commission-section"><div className="artist-commission-heading"><p className="eyebrow">Your idea, in an artist’s hands</p><h2>A painting that<br /><em>starts with you.</em></h2><p>Share the mood, colours, place or memory you have in mind. We’ll help you find an artist whose practice fits, then start a conversation about the work.</p><a className="artist-commission-button" href={commissionLink} target="_blank" rel="noreferrer">Discuss a commission <ArrowUpRight size={16} /></a></div><div className="artist-commission-steps"><article><span>01</span><div><h3>Tell us what you imagine</h3><p>A few words, a reference or a feeling is a good place to begin.</p></div></article><article><span>02</span><div><h3>Meet the right artist</h3><p>We connect your idea with an artist’s materials, style and approach.</p></div></article><article><span>03</span><div><h3>Follow the work taking shape</h3><p>Discuss the direction together as the painting moves from first marks to finished piece.</p></div></article></div><span className="artist-commission-orbit artist-commission-orbit-one"/><span className="artist-commission-orbit artist-commission-orbit-two"/></section>
    <section className="artists-closing" aria-labelledby="artists-closing-title"><div className="artists-closing-copy"><p className="eyebrow"><span>THE LAST LOOK</span><span>—</span><span>THE NEXT CHAPTER</span></p><h2 id="artists-closing-title">One more look.<br /><em>A feeling to take home.</em></h2><p>Some works catch your eye. Some stay with you after you’ve looked away. Find the one that feels like yours.</p><button className="artists-closing-link" onClick={() => onNavigate("/collection")}>Step into the collection <ArrowUpRight size={16} /></button><span className="artists-closing-index">Original works · chosen by feeling</span></div><div className="artists-closing-gallery" aria-label="A rotating selection of original paintings"><div className="artists-closing-orbit artists-closing-orbit-one"/><div className="artists-closing-orbit artists-closing-orbit-two"/>{paintings.length > 0 && [-1, 0, 1].map((offset) => { const index = (closingWorkIndex + offset + paintings.length) % paintings.length; const work = paintings[index]; return <button key={`${work.id}-${offset}`} className={`artists-closing-work ${offset === 0 ? "work-is-center" : offset < 0 ? "work-is-left" : "work-is-right"}`} onClick={() => onOpen({ type: "painting", item: work })} aria-label={`View ${work.title} by ${work.artist}`}><img src={work.image} alt={`${work.title} by ${work.artist}`} /><span><strong>{work.title}</strong><small>{work.artist} · {work.category}</small></span></button>; })}<span className="artists-closing-gallery-caption">A small study in finding what stays</span>{paintings.length > 0 && <div className="artists-closing-gallery-controls"><button onClick={() => setClosingWorkIndex((index) => (index - 1 + paintings.length) % paintings.length)} aria-label="Show previous artworks"><ArrowLeft size={15}/></button><span>{String(closingWorkIndex + 1).padStart(2, "0")} <i>/</i> {String(paintings.length).padStart(2, "0")}</span><button onClick={() => setClosingWorkIndex((index) => (index + 1) % paintings.length)} aria-label="Show next artworks"><ArrowRight size={15}/></button></div>}</div><span className="artists-closing-edition">RACHIVYORA <i>·</i> ARTISTS’ EDIT</span></section>
  </div>;
}

export function EventsPage({ events, onOpen }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const allEvents = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const featured = allEvents.find((event) => new Date(`${event.date}T00:00:00`) >= today) || allEvents[0];
  const laterEvents = allEvents.filter((event) => event.id !== featured?.id);
  const [eventFilter, setEventFilter] = useState("All gatherings");
  const eventTypes = ["All gatherings", ...new Set(allEvents.map((event) => event.type))];
  const visibleEvents = eventFilter === "All gatherings" ? laterEvents : laterEvents.filter((event) => event.type === eventFilter);
  const isPastEvent = (event) => new Date(`${event.date}T00:00:00`) < today;
  const dateLabel = (event) => { const date = new Date(`${event.date}T12:00:00`); return { day: String(date.getDate()).padStart(2, "0"), month: date.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(), year: date.getFullYear() }; };
  if (!featured) return <div className="events-page"><section className="events-empty"><p className="eyebrow">The studio calendar</p><h1>A little pause<br /><em>for looking closer.</em></h1><p>There aren’t any upcoming studio gatherings listed at the moment. Get in touch and we’ll let you know when the next one is announced.</p><a href={`https://wa.me/${STUDIO.whatsapp}?text=${encodeURIComponent("Hello Rachivyora, please let me know when the next studio event is announced.")}`} target="_blank" rel="noreferrer" className="events-empty-link">Ask about the next gathering <ArrowUpRight size={16} /></a></section></div>;
  const featuredDate = dateLabel(featured);
  return <div className="events-page">
    <section className="events-hero">
      <div className="events-hero-copy"><p className="eyebrow"><span>03</span> THE STUDIO CALENDAR</p><h1>A little space.<br /><em>A new perspective.</em></h1><p>Open studios, pigment workshops and exhibitions made for slower looking and good conversation.</p><a className="events-hero-link" href="#event-calendar">Find your next gathering <ArrowRight size={16} /></a><div className="events-hero-index"><span>Meet at the studio</span><span>Look closer · Make together · Stay awhile</span></div></div>
      <motion.article className="events-featured" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65 }}><img src={featured.image} alt={`${featured.title} at Rachivyora`} /><span className="events-featured-shade"/><span className="events-featured-date"><strong>{featuredDate.day}</strong><small>{featuredDate.month}<br />{featuredDate.year}</small></span><span className="events-featured-copy"><span className="events-featured-kicker">{isPastEvent(featured) ? "FROM THE STUDIO ARCHIVE" : "UP NEXT"} <i>·</i> {featured.type.toUpperCase()}</span><strong>{featured.title}</strong><span>{featured.summary}</span><span className="events-featured-meta">{featured.time} <i>·</i> {featured.venue || "Rachivyora Studio"} <i>·</i> {featured.seats || "Details inside"}</span><span className="events-featured-actions"><button onClick={() => onOpen({ type: "event", item: featured })}>Full event details <ArrowUpRight size={15} /></button>{!isPastEvent(featured) && <a href={eventWhatsApp(featured)} target="_blank" rel="noreferrer" data-testid="event-register-button">Reserve a place <ArrowUpRight size={15} /></a>}</span></span><span className="events-featured-number">01 / {String(allEvents.length).padStart(2, "0")}</span></motion.article>
    </section>
    <section className="events-principles"><div><span>01</span><strong>See the process</strong><small>Open studio</small></div><div><span>02</span><strong>Work with materials</strong><small>Workshops</small></div><div><span>03</span><strong>Meet new perspectives</strong><small>Exhibitions</small></div></section>
    <section id="event-calendar" className="events-calendar"><div className="events-calendar-heading"><div><p className="eyebrow">A date to look forward to</p><h2>Gatherings at<br /><em>the studio.</em></h2></div><p>Small, thoughtful moments around art: time to meet the makers, try a material and spend a little longer with the work.</p></div><div className="events-calendar-toolbar"><span>{String(allEvents.length).padStart(2, "0")} events in the studio calendar</span><div role="group" aria-label="Filter events by type">{eventTypes.map((type) => <button key={type} className={eventFilter === type ? "event-filter-active" : ""} onClick={() => setEventFilter(type)} aria-pressed={eventFilter === type}>{type}</button>)}</div></div>
      {visibleEvents.length ? <div className="events-card-grid">{visibleEvents.map((event, index) => { const date = dateLabel(event); const past = isPastEvent(event); return <motion.article key={event.id} className="events-card" data-testid={`event-open-${event.id}`} initial={{ opacity: 0, y: 24, rotate: index % 2 ? 1 : -1 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} whileHover={{ y: -7 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .55, delay: index * .1 }}><button className="events-card-image" onClick={() => onOpen({ type: "event", item: event })} aria-label={`Open details for ${event.title}`}><img src={event.image} alt={`${event.title} gathering`} loading="lazy" /><span>{event.type}</span><ArrowUpRight size={17} /></button><div className="events-card-body"><span className="events-card-date"><strong>{date.day}</strong><span>{date.month}<br />{date.year}</span></span><div className="events-card-copy"><div className="events-card-title-row"><strong>{event.title}</strong><span className={past ? "event-status event-status-past" : "event-status"}>{past ? "Past" : "Booking open"}</span></div><span className="events-card-summary">{event.summary}</span><p className="events-card-description">{event.description || event.summary}</p><div className="events-card-details"><span><Clock3 size={13}/>{event.time}</span><span><MapPin size={13}/>{event.venue || "Rachivyora Studio"}</span></div><div className="events-card-footer"><span className="events-card-seats"><Users size={13}/>{event.seats || "Ask about availability"}</span><div><button onClick={() => onOpen({ type: "event", item: event })}>Full details</button>{!past && <a href={eventWhatsApp(event)} target="_blank" rel="noreferrer" onClick={(click) => click.stopPropagation()}>Book event <ArrowUpRight size={14}/></a>}</div></div></div></div></motion.article>; })}</div> : <div className="events-filter-empty"><span>—</span><p>The featured {eventFilter.toLowerCase()} is above. Try another event type to see more.</p></div>}
    </section>
    <section className="events-invitation"><span className="events-invitation-mark">R.</span><div><p className="eyebrow">Bring your curiosity</p><h2>Good art makes<br /><em>room for everyone.</em></h2><p>Come as you are. Stay for the colours, the conversation and the people making the work.</p></div><button onClick={() => onOpen({ type: "event", item: featured })}>See the next date <ArrowUpRight size={16} /></button><span className="events-invitation-line"/></section>
  </div>;
}

export function ContactPage() {
  const { status, onSubmit } = useEnquiryForm();
  const visitWhatsApp = `https://wa.me/${STUDIO.whatsapp}?text=${encodeURIComponent("Hello Rachivyora, I would love to plan a visit to the studio. Please share the address and a suitable time.")}`;
  return <main className="visit-page">
    <section className="visit-hero">
      <div className="visit-hero-copy"><p className="eyebrow"><span>04</span> COME A LITTLE CLOSER</p><h1>Step into<br /><em>a slower kind<br />of looking.</em></h1><p className="visit-hero-intro">Meet the work where it begins. Take your time with the textures, ask what you’re curious about, and find the piece that feels like yours.</p><a className="visit-primary-link" href={visitWhatsApp} target="_blank" rel="noreferrer" data-testid="visit-plan-button"><CalendarDays size={16} /> Plan your studio visit <ArrowUpRight size={15} /></a><div className="visit-hero-note"><span>RACHIVYORA STUDIO</span><span>Art · conversation · time well spent</span></div></div>
      <motion.figure className="visit-room" initial={{ opacity: 0, y: 25, rotate: 1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: .8, ease: [.2, .7, .2, 1] }}>
        <div className="visit-room-orbit visit-room-orbit-a"/><div className="visit-room-orbit visit-room-orbit-b"/>
        <motion.div className="visit-room-frame" whileHover={{ rotateY: -5, rotateX: 2, y: -5 }} transition={{ type: "spring", stiffness: 120, damping: 18 }}><img src="https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?q=85&w=1400&auto=format&fit=crop" alt="A welcoming art gallery with paintings arranged for a close look" /><span className="visit-room-image-wash"/><span className="visit-room-label"><small>A PLACE FOR</small><strong>Looking<br /><em>closer.</em></strong><small>TAKE YOUR TIME · FIND YOUR PIECE</small></span></motion.div>
        <span className="visit-room-side-note">AN OPEN INVITATION <i>—</i> 01</span><span className="visit-room-seal">R.<small>VISIT<br />THE STUDIO</small></span><span className="visit-room-plinth"/>
      </motion.figure>
    </section>
    <section className="visit-rituals" aria-label="What to expect on your visit"><article><span>01 / ARRIVE</span><strong>Come as you are.</strong><p>Bring a question, an idea for your wall, or simply a little time to look around.</p></article><article><span>02 / DISCOVER</span><strong>Meet the work up close.</strong><p>Notice the brushwork, the materials and the small details that photographs can miss.</p></article><article><span>03 / CONNECT</span><strong>Let’s talk it through.</strong><p>We’ll help with the story, scale and practical details of a piece you’re considering.</p></article></section>
    <section className="visit-contact-section"><div className="visit-contact-intro"><p className="eyebrow">Make a little time for art</p><h2>Your visit<br /><em>starts here.</em></h2><p>Message us before you come and we’ll share the studio address and help find a time that works for you.</p><a href={visitWhatsApp} target="_blank" rel="noreferrer" className="visit-secondary-link" data-testid="visit-whatsapp-button">Ask about a visit <ArrowUpRight size={15} /></a><StudioContact className="contact-links visit-contact-links" testPrefix="page-contact" /></div><form className="visit-enquiry-form" onSubmit={onSubmit}><p className="eyebrow">Or leave us a note</p><h3>We’ll be glad<br />to hear from you.</h3><input required name="name" placeholder="Your name" data-testid="page-contact-name" /><input required name="email" type="email" placeholder="Your email" data-testid="page-contact-email" /><select name="topic" defaultValue="Studio visit" data-testid="page-contact-topic"><option>Studio visit</option><option>Artwork enquiry</option><option>Custom painting</option><option>Workshop</option></select><textarea required name="message" rows="3" placeholder="What would you like to know?" data-testid="page-contact-message" /><button className="dark-button" type="submit" disabled={status === "sending"} data-testid="page-contact-submit">{status === "sending" ? "Sending..." : "Send a note"} <ArrowUpRight size={16} /></button><EnquiryStatus status={status} testId="page-contact" /></form></section>
  </main>;
}

function PaintingConvergenceScene({ paintings, reduceMotion }) {
  const mountRef = useRef(null);
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      mount.dataset.webgl = "unavailable";
      return undefined;
    }
    mount.dataset.webgl = "ready";
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.className = "enquiry-three-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
    camera.position.set(0, 0, 9.3);
    scene.add(new THREE.AmbientLight(0xffead6, 2.15));
    const keyLight = new THREE.DirectionalLight(0xffd9bb, 3.3);
    keyLight.position.set(-3, 5, 8);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x9eabb0, 22, 14);
    fillLight.position.set(4, -2, 4);
    scene.add(fillLight);

    const palette = [["#be785d", "#dfb894", "#536250"], ["#7a8070", "#d8c5a8", "#a4553e"], ["#4d6470", "#d2ad80", "#9b6650"], ["#b88869", "#e4d5bd", "#65725d"], ["#776454", "#c5a17c", "#53666a"], ["#a85f49", "#ddd0bb", "#87907b"], ["#9d8d77", "#547078", "#c27957"]];
    const fallbackTexture = (index) => {
      const canvas = document.createElement("canvas");
      canvas.width = 480; canvas.height = 620;
      const ctx = canvas.getContext("2d");
      const colors = palette[index % palette.length];
      const wash = ctx.createLinearGradient(0, 0, 480, 620);
      wash.addColorStop(0, colors[0]); wash.addColorStop(.52, colors[1]); wash.addColorStop(1, colors[2]);
      ctx.fillStyle = wash; ctx.fillRect(0, 0, 480, 620);
      for (let stroke = 0; stroke < 70; stroke += 1) {
        ctx.globalAlpha = .12 + Math.random() * .3;
        ctx.strokeStyle = colors[stroke % colors.length];
        ctx.lineWidth = 8 + Math.random() * 32;
        ctx.lineCap = "round";
        ctx.beginPath();
        const x = Math.random() * 480, y = Math.random() * 620;
        ctx.moveTo(x, y); ctx.bezierCurveTo(x + 100, y - 100, x - 80, y + 120, x + Math.random() * 190 - 80, y + Math.random() * 160 - 60); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };
    const artList = (paintings || []).slice(0, 7);
    const targets = [[-2.34, 1.1, -.45], [-.83, 1.45, -.2], [.84, 1.26, -.48], [2.35, .88, -.2], [-1.67, -.99, -.28], [0, -1.34, -.5], [1.72, -1.12, -.22]];
    const starts = [[-6, 1.5, 1.1], [0, 5.3, .7], [6, 1.3, 1], [6, -4.5, .6], [-6, -1.6, 1], [0, -5, .8], [5.8, 4.2, .7]];
    let disposed = false;
    const cards = artList.map((painting, index) => {
      const group = new THREE.Group();
      const frameMaterial = new THREE.MeshStandardMaterial({ color: [0xeee2d3, 0xd6bda2, 0xf1e7da][index % 3], roughness: .75, metalness: .04, transparent: true, opacity: 0 });
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.7, .13), frameMaterial);
      group.add(frame);
      const texture = fallbackTexture(index);
      const artMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0, toneMapped: false });
      const artwork = new THREE.Mesh(new THREE.PlaneGeometry(1.13, 1.49), artMaterial);
      artwork.position.z = .071;
      group.add(artwork);
      group.position.set(...starts[index]);
      group.rotation.set((index % 2 ? -.2 : .19), (index % 3 - 1) * .18, (index % 2 ? -.36 : .34));
      scene.add(group);
      if (painting?.image) {
        const loader = new THREE.TextureLoader();
        loader.setCrossOrigin("anonymous");
        loader.load(painting.image, (loaded) => {
          if (disposed) { loaded.dispose(); return; }
          loaded.colorSpace = THREE.SRGBColorSpace;
          artMaterial.map = loaded;
          artMaterial.needsUpdate = true;
          texture.dispose();
        }, undefined, () => {});
      }
      const target = targets[index];
      const targetRotation = [index % 2 ? -.025 : .035, (index % 3 - 1) * .035, [ -.12, .08, -.06, .12, .08, -.015, -.08 ][index]];
      return { group, frameMaterial, artMaterial, start: starts[index], target, targetRotation, index };
    });

    // texture callbacks can run after this effect cleans up; use a mutable guard set on cleanup.
    const onPointerMove = (event) => {
      const bounds = mount.getBoundingClientRect();
      pointerTarget.x = ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - .5) * 2;
      pointerTarget.y = -((event.clientY - bounds.top) / Math.max(bounds.height, 1) - .5) * 2;
    };
    const onPointerLeave = () => { pointerTarget.x = 0; pointerTarget.y = 0; };
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    mount.addEventListener("pointermove", onPointerMove);
    mount.addEventListener("pointerleave", onPointerLeave);
    const resize = () => {
      const width = Math.max(mount.clientWidth, 1), height = Math.max(mount.clientHeight, 1);
      camera.aspect = width / height;
      camera.position.z = camera.aspect < 1 ? 12 : 9.3;
      camera.updateProjectionMatrix();
      const horizontalScale = camera.aspect < 1 ? .68 : 1;
      cards.forEach(({ group, start, target }) => {
        group.userData.startX = start[0] * horizontalScale;
        group.userData.targetX = target[0] * horizontalScale;
      });
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();
    const started = performance.now();
    let frameId;
    const render = (now) => {
      const elapsed = (now - started) / 1000;
      cards.forEach(({ group, frameMaterial, artMaterial, start, target, targetRotation, index }) => {
        const progress = reduceMotion ? 1 : THREE.MathUtils.clamp((elapsed - index * .13) / 1.48, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        group.position.set(THREE.MathUtils.lerp(group.userData.startX, group.userData.targetX, eased), THREE.MathUtils.lerp(start[1], target[1], eased), THREE.MathUtils.lerp(start[2], target[2], eased));
        group.rotation.set(...targetRotation.map((value, axis) => THREE.MathUtils.lerp([.19, 0, .34][axis], value, eased)));
        frameMaterial.opacity = eased;
        artMaterial.opacity = eased;
        if (progress >= 1 && !reduceMotion) group.position.y += Math.sin(elapsed * .7 + index) * .014;
      });
      if (!reduceMotion) {
        pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * .035;
        pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * .035;
        camera.position.x = pointerCurrent.x * .18;
        camera.position.y = pointerCurrent.y * .12;
        camera.lookAt(0, 0, 0);
      }
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(render);
    };
    frameId = requestAnimationFrame(render);
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      mount.removeEventListener("pointermove", onPointerMove);
      mount.removeEventListener("pointerleave", onPointerLeave);
      cards.forEach(({ group, frameMaterial, artMaterial }) => {
        scene.remove(group);
        group.traverse((object) => { if (object.geometry) object.geometry.dispose(); });
        frameMaterial.dispose(); artMaterial.map?.dispose(); artMaterial.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [paintings, reduceMotion]);
  return <div className="enquiry-three-scene" ref={mountRef} role="img" aria-label="Three-dimensional paintings fly in from every side and assemble into a gallery wall" />;
}

export function EnquiryPage() {
  const { status, onSubmit } = useEnquiryForm();
  const reduceMotion = useReducedMotion();
  const enquiryWhatsApp = `https://wa.me/${STUDIO.whatsapp}?text=${encodeURIComponent("Hello Rachivyora, I have an enquiry about your artwork and would love to talk it through.")}`;
  return <main className="enquiry-page">
    <section className="enquiry-hero">
      <div className="enquiry-copy"><p className="eyebrow"><span>05</span> START A CONVERSATION</p><h1>Good things<br />begin with<br /><em>a question.</em></h1><p>Tell us what you’re looking for. A painting, a commission, a collaboration, or help choosing a piece for your space — we’ll take it from there, together.</p><a href="#enquiry-form" className="enquiry-start-link">Share your thought <ArrowUpRight size={15} /></a><div className="enquiry-note"><span>NO QUESTION TOO SMALL</span><span>A PERSON WILL READ YOUR MESSAGE</span></div></div>
      <motion.div className="enquiry-object-stage" initial={{ opacity: 0, scale: .96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .8, ease: [.2, .7, .2, 1] }}>
        <PaintingConvergenceScene paintings={PAINTINGS} reduceMotion={reduceMotion} />
        <span className="enquiry-stage-caption"><small>A THOUGHT, IN FORM</small><strong>Let’s make<br /><em>something matter.</em></strong></span><span className="enquiry-stage-index">STUDIO NOTE <i>—</i> 05</span><span className="enquiry-stage-plinth"/>
      </motion.div>
    </section>
    <section className="enquiry-form-section" id="enquiry-form"><div className="enquiry-form-heading"><p className="eyebrow">A few details to get us started</p><h2>What’s on<br /><em>your mind?</em></h2><p>Share a little context and we’ll reply using the details you leave below.</p><a href={enquiryWhatsApp} target="_blank" rel="noreferrer" className="enquiry-whatsapp-link" data-testid="enquiry-whatsapp-link">Rather message? WhatsApp us <ArrowUpRight size={14}/></a></div><form className="enquiry-form" onSubmit={onSubmit} data-testid="enquiry-form"><div className="enquiry-form-topline"><span>YOUR NOTE TO RACHIVYORA</span><span>01 / 04</span></div><label>Your name<input required name="name" autoComplete="name" placeholder="How should we address you?" data-testid="enquiry-name" /></label><label>Email address<input required name="email" type="email" autoComplete="email" placeholder="Where can we write back?" data-testid="enquiry-email" /></label><label>I’m writing about<select name="topic" defaultValue="An original artwork" data-testid="enquiry-topic"><option>An original artwork</option><option>A custom commission</option><option>A studio visit</option><option>An event or workshop</option><option>A collaboration</option><option>Something else</option></select></label><label>Your message<textarea required name="message" rows="4" placeholder="Tell us a little about what you have in mind..." data-testid="enquiry-message" /></label><div className="enquiry-submit-row"><span>We’ll get back to you as soon as we can.</span><button type="submit" className="dark-button" disabled={status === "sending"} data-testid="enquiry-submit">{status === "sending" ? "Sending..." : "Send enquiry"} <ArrowUpRight size={15}/></button></div><EnquiryStatus status={status} testId="enquiry" /></form></section>
  </main>;
}

export function PageRouterView({ page, dark, onToggle, onNavigate }) {
  const [detail, setDetail] = useState(null);
  const paintings = usePaintings();
  const artists = useArtists();
  const events = useEvents();
  const slug = page.startsWith("/collection/") ? page.split("/")[2] : null;
  const shared = slug && paintings.find((p) => p.slug === slug);
  useEffect(() => {
    document.title = shared ? `${shared.title} by ${shared.artist} | Rachivyora` : "Rachivyora — Where Art Meets Soul";
  }, [shared, page]);
  const closeDetail = () => { setDetail(null); if (slug) onNavigate("/collection"); };
  const content = slug ? <ArtworkPage work={shared} onNavigate={onNavigate} /> : page === "/collection" ? <GalleryPage paintings={paintings} onNavigate={onNavigate} /> : page === "/our-story" ? <OurStoryPage onNavigate={onNavigate} /> : page === "/artists" ? <ArtistsPage artists={artists} paintings={paintings} onOpen={setDetail} onNavigate={onNavigate} /> : page === "/events" ? <EventsPage events={events} onOpen={setDetail} /> : page === "/enquire" ? <EnquiryPage /> : <ContactPage />;
  const footerNavigate = (event, href) => {
    event.preventDefault();
    if (href === "#story") {
      onNavigate("/");
      window.setTimeout(() => document.querySelector("#story")?.scrollIntoView({ behavior: "smooth" }), 120);
    } else {
      onNavigate(href);
    }
  };
  return <div className="page-shell"><PageHeader dark={dark} onToggle={onToggle} onNavigate={onNavigate} /><main>{content}</main>
    <footer className="site-footer">
      <div className="site-footer-grid">
        <div className="footer-brand">
          <BrandLogo light footer href="#home" onClick={(event) => { event.preventDefault(); onNavigate("/"); }} testId="page-footer-brand-logo" />
          <p className="footer-brand-copy">Original works, thoughtful commissions and a place to meet art. Find a piece that feels like yours.</p>
          {STUDIO.googleProfileUrl && <a className="footer-map-link" href={STUDIO.googleProfileUrl} target="_blank" rel="noreferrer" data-testid="page-footer-google-profile"><MapPin size={14} /> Find the studio</a>}
        </div>
        <nav className="site-footer-nav" aria-label="Footer navigation">
          <p className="footer-heading">Explore</p>
          {[["Home", "/"], ["Our story", "/our-story"], ["Collection", "/collection"], ["Artists", "/artists"], ["Events", "/events"], ["Contact", "/contact"]].map(([label, href]) => <a key={label} href={href} onClick={(event) => footerNavigate(event, href)} data-testid={`page-footer-nav-${label.toLowerCase().replace(" ", "-")}`}>{label}</a>)}
        </nav>
        <div className="site-footer-contact">
          <p className="footer-heading">Get in touch</p>
          <StudioContact className="footer-contact-list" testPrefix="page-footer-contact" />
        </div>
      </div>
      <div className="site-footer-bottom">
        <p>© {new Date().getFullYear()} Rachivyora. All rights reserved.</p>
        <span>Where art meets soul.</span>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} data-testid="page-footer-back-to-top">Back to top ↑</button>
      </div>
    </footer>
    <Wishlist paintings={paintings} onOpen={setDetail} /><DetailModal detail={detail} onClose={closeDetail} onOpen={setDetail} paintings={paintings} artists={artists} /></div>;
}
