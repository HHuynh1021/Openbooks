import axios from "axios"

const API = import.meta.env.VITE_BASE_DIR


const api = axios.create({
  baseURL: API,
  withCredentials: true,
})

// Get CSRF token from cookie
function getCsrfToken() {
  const match = document.cookie.match(/csrftoken=([^;]+)/)
  return match ? match[1] : ''
}

api.interceptors.request.use((config) => {
  if (config.method && ['post', 'put', 'patch', 'delete'].includes(config.method)) {
    config.headers['X-CSRFToken'] = getCsrfToken()
  }
  return config
})

export default api;