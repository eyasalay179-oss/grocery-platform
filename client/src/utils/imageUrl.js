// The API saves a photo path like "/uploads/products/abc.jpg".
// The browser needs the API server's address in front: http://localhost:5000/uploads/products/abc.jpg
const API_ORIGIN = new URL(import.meta.env.VITE_API_URL, window.location.origin).origin

export function imageUrl(path) {
  return path ? `${API_ORIGIN}${path}` : null
}
