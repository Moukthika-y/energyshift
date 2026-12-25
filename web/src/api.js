// Today: read the static JSON files.
// Later: point BASE at the FastAPI server and everything switches over.
const BASE = '/data'

export function getJson(name) {
  return fetch(`${BASE}/${name}.json`).then((r) => r.json())
}