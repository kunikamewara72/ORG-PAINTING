import { useQuery } from "@tanstack/react-query";
import { ARTISTS, EVENTS, PAINTINGS } from "@/data";

const API = `${process.env.REACT_APP_BACKEND_URL || "http://localhost:8000"}/api`;

const get = async (path) => {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
};

const useList = (name, fallback = []) => useQuery({ queryKey: [name], queryFn: () => get(`/${name}`) }).data || fallback;

export const usePaintings = () => useList("paintings", PAINTINGS);
export const useArtists = () => useList("artists", ARTISTS);
export const useEvents = () => useList("events", EVENTS);

export const sendEnquiry = async (form) => {
  const res = await fetch(`${API}/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(new FormData(form))),
  });
  if (!res.ok) throw new Error("Enquiry failed");
};
