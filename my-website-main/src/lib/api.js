import { useQuery } from "@tanstack/react-query";
import { ARTISTS, EVENTS, PAINTINGS } from "@/data";
import { STUDIO } from "@/constants/studio";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL?.replace(/\/+$/, "");
const API = BACKEND_URL ? `${BACKEND_URL}/api` : null;

const get = async (path) => {
  if (!API) throw new Error("No enquiry API is configured.");
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
};

const useList = (name, fallback = []) => useQuery({ queryKey: [name], queryFn: () => get(`/${name}`), enabled: Boolean(API) }).data || fallback;

export const usePaintings = () => useList("paintings", PAINTINGS);
export const useArtists = () => useList("artists", ARTISTS);
export const useEvents = () => useList("events", EVENTS);

export const sendEnquiry = async (form) => {
  if (!API) {
    const fields = Object.fromEntries(new FormData(form));
    const message = `Hello Rachivyora, I have an enquiry.\n\nName: ${fields.name || ""}\nEmail: ${fields.email || ""}\nTopic: ${fields.topic || "General enquiry"}\n\n${fields.message || ""}`;
    window.open(`https://wa.me/${STUDIO.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    return { delivery: "whatsapp" };
  }
  const res = await fetch(`${API}/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(new FormData(form))),
  });
  if (!res.ok) throw new Error("Enquiry failed");
};
