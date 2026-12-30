import { useState } from "react";
import { ArrowUpRight, Check, MapPin, Sparkles } from "lucide-react";
import { PageHeader } from "@/pages/pages";
import { useArtists } from "@/lib/api";
import { applyAsVendor } from "@/lib/vendor";
import "./vendors.css";

export function VendorPage({ dark, onToggle, onNavigate }) {
  const artists = useArtists();
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    setError("");
    try {
      await applyAsVendor(Object.fromEntries(new FormData(event.currentTarget)));
      form.reset();
      setStatus("sent");
    } catch (failure) {
      setError(failure.message || "We could not send your introduction. Please try again.");
      setStatus("error");
    }
  };

  return <div className="page-shell vendor-page"><PageHeader dark={dark} onToggle={onToggle} onNavigate={onNavigate} />
    <main>
      <section className="vendor-hero"><div className="vendor-hero-copy"><p className="eyebrow">A place for independent makers</p><h1>Make room<br />for <em>your work.</em></h1><p>Meet artists and studios whose hands, materials and point of view make every piece its own.</p><a href="#vendor-intro" className="dark-button">Meet our artists <ArrowUpRight size={15} /></a></div><div className="vendor-hero-art"><img src="/artists-studio.png" alt="A warm, light-filled artist studio with original works" /><span>RACHIVYORA / ARTIST DIRECTORY</span><i>01 — 03</i></div></section>
      <section className="vendor-intro" id="vendor-intro"><p className="eyebrow">01 — The people behind the work</p><h2>Art is made<br /><em>in good company.</em></h2><p>Our artist community brings together distinct practices, lived experience and a shared care for making. Browse their work, then come meet us.</p></section>
      <section className="vendor-artists"><div className="vendor-section-heading"><div><p className="eyebrow">The directory</p><h2>Artists & <em>studios.</em></h2></div><span>{String(artists.length).padStart(2, "0")} voices</span></div><div className="vendor-artist-grid">{artists.map((artist, index) => <article className="vendor-artist-card" key={artist.id}><div className="vendor-artist-image"><img src={artist.image} alt={`${artist.name} artwork`} /><span>{String(index + 1).padStart(2, "0")}</span></div><div className="vendor-artist-meta"><div><h3>{artist.name}</h3><p>{artist.style}</p></div><MapPin size={16} aria-hidden="true" /></div><p className="vendor-artist-copy">{artist.bio || "An independent maker sharing a distinct point of view through original work."}</p></article>)}</div></section>
      <section className="vendor-join" id="become-a-vendor"><div className="vendor-join-copy"><p className="eyebrow">02 — Your invitation</p><Sparkles size={24} strokeWidth={1.2} /><h2>Bring your<br /><em>practice here.</em></h2><p>Tell us about your work and the way you make it. We review every introduction personally.</p><div className="vendor-promise"><Check size={16} /> No listing fees to apply</div><div className="vendor-promise"><Check size={16} /> Every application is read by our team</div></div><form className="vendor-form" onSubmit={submit}><div className="vendor-form-topline"><span>ARTIST / STUDIO INTRODUCTION</span><span>01 / 01</span></div><label>Your name<input name="name" required minLength="2" maxLength="120" autoComplete="name" /></label><div className="vendor-form-row"><label>Email address<input name="email" type="email" required autoComplete="email" /></label><label>Phone number<input name="phone" required minLength="5" maxLength="40" autoComplete="tel" /></label></div><div className="vendor-form-row"><label>City or location<input name="location" required minLength="2" maxLength="120" autoComplete="address-level2" /></label><label>Your medium<input name="medium" required minLength="2" maxLength="100" placeholder="Painting, sculpture…" /></label></div><label>Portfolio link <span className="vendor-optional">OPTIONAL</span><input name="portfolio_url" type="url" placeholder="https://" /></label><label>Tell us about your practice<textarea name="biography" rows="5" required minLength="30" maxLength="3000" placeholder="A few lines about your work, materials and what you are exploring…" /></label><div className="vendor-form-submit"><p>We will reply to the email you share.</p><button className="dark-button" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send introduction"} <ArrowUpRight size={15} /></button></div>{status === "sent" && <p className="vendor-form-success" role="status">Thank you. Your introduction is with our team.</p>}{error && <p className="vendor-form-error" role="alert">{error}</p>}</form></section>
    </main>
  </div>;
}
