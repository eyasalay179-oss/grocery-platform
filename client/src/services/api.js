import axios from 'axios'

// One axios instance for every backend call.
// The base URL comes from client/.env, so we never hard-code localhost in pages.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

// Before every request: if we have a token, send it as "Authorization: Bearer <token>"
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Server errors come as { message }. This gives pages one easy way to read it.
export function getErrorMessage(err) {
  return err.response?.data?.message || 'Could not reach the server. Please try again.'
}

export default api
