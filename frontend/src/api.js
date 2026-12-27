// Today: read the static JSON files.
// Later: point BASE at the FastAPI server and everything switches over.
// If VITE_API_URL is set, ask the backend. Otherwise read the static JSON files.
const API = import.meta.env.VITE_API_URL

export function getJson(name) {
  const url = API ? `${API}/${name}` : `/data/${name}.json`
  return fetch(url).then((r) => r.json())
}