import { useState } from "react";
import { Heart, X, ArrowUpRight } from "lucide-react";
import { toggleSaved, useSavedIds } from "@/lib/wishlist";
import { formatPrice, wishlistWhatsApp } from "@/constants/studio";

export function HeartButton({ painting, testId }) {
  const ids = useSavedIds();
  const saved = ids.includes(painting.id);
  return <button type="button" aria-label={saved ? "Remove from saved works" : "Save this work"} aria-pressed={saved} data-testid={testId} onClick={() => toggleSaved(painting.id)} style={{ border: 0, background: "transparent", color: saved ? "#c86d51" : "inherit", padding: 6 }}><Heart size={17} fill={saved ? "currentColor" : "none"} /></button>;
}

export function Wishlist({ paintings = [], onOpen }) {
  const ids = useSavedIds();
  const [open, setOpen] = useState(false);
  const saved = paintings.filter((painting) => ids.includes(painting.id));
  if (!ids.length) return null;
  return <>
    <button type="button" className="wishlist-open" onClick={() => setOpen(true)} data-testid="wishlist-open-button" style={{ position: "fixed", zIndex: 9, right: 25, bottom: 85, border: 0, borderRadius: 24, padding: "11px 15px", background: "var(--brown)", color: "var(--paper)" }}><Heart size={15} /> Saved {ids.length}</button>
    {open && <div className="modal-backdrop" onClick={() => setOpen(false)}><section className="wishlist-drawer" role="dialog" aria-modal="true" aria-label="Saved works" data-testid="wishlist-drawer" onClick={(e) => e.stopPropagation()} style={{ justifySelf: "end", height: "100%", width: "min(440px, 100%)", background: "var(--paper)", padding: 28, overflow: "auto" }}>
      <button type="button" className="modal-close" aria-label="Close saved works" onClick={() => setOpen(false)}><X size={18} /></button><p className="eyebrow">Your collection</p><h2>Saved works</h2>
      {saved.map((painting) => <article key={painting.id} data-testid={`wishlist-item-${painting.id}`} style={{ display: "grid", gridTemplateColumns: "72px 1fr auto", gap: 12, alignItems: "center", padding: "14px 0", borderBottom: "1px solid var(--line)" }}><img src={painting.image} alt="" style={{ width: 72, height: 80, objectFit: "cover" }} /><button type="button" onClick={() => { onOpen?.({ type: "painting", item: painting }); setOpen(false); }} style={{ border: 0, background: "transparent", textAlign: "left" }}><strong>{painting.title}</strong><br />{painting.artist}<br />{formatPrice(painting.price)}</button><button type="button" aria-label={`Remove ${painting.title}`} data-testid={`wishlist-remove-${painting.id}`} onClick={() => toggleSaved(painting.id)}><X size={16} /></button></article>)}
      <p data-testid="wishlist-total"><strong>Total: {formatPrice(saved.reduce((sum, item) => sum + item.price, 0))}</strong></p>
      {saved.length > 0 && <a className="dark-button" data-testid="wishlist-whatsapp-button" href={wishlistWhatsApp(saved)} target="_blank" rel="noreferrer">Enquire on WhatsApp <ArrowUpRight size={15} /></a>}
    </section></div>}
  </>;
}
