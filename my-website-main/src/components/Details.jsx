import { useState } from "react";
import { ArrowUpRight, MapPin, Phone, Mail, X, Instagram } from "lucide-react";
import { BUDGETS, STUDIO, formatPrice, generalWhatsApp, paintingWhatsApp, eventWhatsApp } from "@/constants/studio";
import { sendEnquiry } from "@/lib/api";
import { HeartButton } from "@/components/Wishlist";

export function BudgetFilter({ value, onChange }) {
  return <label className="budget-filter">Budget <select aria-label="Filter by budget" value={value} onChange={(event) => onChange(event.target.value)}>{BUDGETS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>;
}

export function StatusTag({ painting, className = "" }) {
  const sold = painting.status === "sold";
  return <span className={`status-tag ${sold ? "status-sold" : "status-available"} ${className}`} data-testid={`painting-status-${painting.id}`}>{sold ? "Sold" : "Available"}</span>;
}

export function WhatsAppLink({ href, children, className = "", testId }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer" data-testid={testId}>{children}</a>;
}

export function clickable(onClick) {
  return { role: "button", tabIndex: 0, onClick, onKeyDown: (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick(event); } } };
}

export function StudioContact({ className = "", testPrefix = "contact" }) {
  return <div className={className}>
    <a href={`tel:${STUDIO.phoneTel}`} data-testid={`${testPrefix}-phone`}><Phone size={14} /> {STUDIO.phoneDisplay}</a>
    <a href={`mailto:${STUDIO.email}`} data-testid={`${testPrefix}-email`}><Mail size={14} /> {STUDIO.email}</a>
    <a href={generalWhatsApp()} target="_blank" rel="noreferrer" data-testid={`${testPrefix}-whatsapp`}><ArrowUpRight size={14} /> WhatsApp</a>
    {STUDIO.addressLines?.length > 0 && <p data-testid={`${testPrefix}-address`}><MapPin size={14} /> {STUDIO.addressLines.join(", ")}</p>}
    {STUDIO.instagramUrl && <a href={STUDIO.instagramUrl} target="_blank" rel="noreferrer"><Instagram size={14} /> {STUDIO.instagramHandle || "Instagram"}</a>}
  </div>;
}

export function useEnquiryForm() {
  const [status, setStatus] = useState("idle");
  const onSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try { const result = await sendEnquiry(form); setStatus(result?.delivery === "whatsapp" ? "success-whatsapp" : "success"); form.reset(); }
    catch { setStatus("error"); }
  };
  return { status, onSubmit };
}

export function EnquiryStatus({ status, testId }) {
  if (status === "success-whatsapp") return <div className="success-message" data-testid={`${testId}-success`}><strong>Your message is ready in WhatsApp.</strong><p>Send it there to finish your enquiry.</p></div>;
  if (status === "success") return <div className="success-message" data-testid={`${testId}-success`}><strong>Thank you for reaching out.</strong><p>We’ll be in touch soon.</p><a href={generalWhatsApp()} target="_blank" rel="noreferrer" data-testid={`${testId}-success-whatsapp`}>Message us on WhatsApp</a></div>;
  if (status === "error") return <p role="alert" data-testid={`${testId}-error`}>We couldn’t send your enquiry. Please try again.</p>;
  return null;
}

export function DetailModal({ detail, onClose, onOpen, paintings = [], artists = [] }) {
  if (!detail) return null;
  const { type, item } = detail;
  const artist = type === "artist" ? item : artists.find((entry) => entry.id === item.artist_id || entry.name === item.artist);
  const closeOnBackdrop = (event) => { if (event.target === event.currentTarget) onClose(); };
  return <div className="modal-backdrop" onMouseDown={closeOnBackdrop} onKeyDown={(event) => { if (event.key === "Escape") onClose(); }}><section className="detail-modal" role="dialog" aria-modal="true" aria-label={`${item.title || item.name} details`} data-testid="detail-modal">
    <button className="modal-close" onClick={onClose} aria-label="Close" data-testid="close-detail-button"><X size={18} /></button>
    {item.image && <img src={item.image} alt={item.title || item.name} />}
    <div className="detail-copy"><p className="eyebrow">{type === "painting" ? item.category || item.medium : type}</p><h2>{item.title || item.name}</h2><p>{item.description || item.bio || item.summary}</p>
      {type === "painting" && <><dl><div><dt>Artist</dt><dd>{item.artist}</dd></div><div><dt>Medium</dt><dd>{item.medium}</dd></div><div><dt>Size</dt><dd>{item.size}</dd></div><div><dt>Status</dt><dd>{item.status === "sold" ? "Sold" : "Available"}</dd></div></dl><div className="detail-bottom"><strong>{formatPrice(item.price)}</strong><div><HeartButton painting={item} testId={`detail-save-${item.id}`} /><a className="dark-button" href={paintingWhatsApp(item)} target="_blank" rel="noreferrer" data-testid="modal-enquire-button">Enquire <ArrowUpRight size={15} /></a></div></div>
        {artist && <button className="text-link" data-testid="detail-artist-link" onClick={() => onOpen({ type: "artist", item: artist })}>Meet {artist.name}</button>}
      </>}
      {type === "artist" && paintings.filter((work) => work.artist_id === item.id || work.artist === item.name).map((work) => <button key={work.id} className="text-link" data-testid={`detail-work-${work.id}`} onClick={() => onOpen({ type: "painting", item: work })}>{work.title} · {formatPrice(work.price)}</button>)}
      {type === "event" && <a className="dark-button" href={eventWhatsApp(item)} target="_blank" rel="noreferrer" data-testid="event-reserve-button">Reserve a place <ArrowUpRight size={15} /></a>}
    </div>
  </section></div>;
}
