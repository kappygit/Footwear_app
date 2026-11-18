import axios from 'axios';

// Helper to extract clean human-readable error messages from Frappe responses
export function parseFrappeError(error: any): string {
  if (!error) return 'An unexpected error occurred';
  if (typeof error === 'string') return error;

  const data = error.response?.data;
  if (!data) return error.message || 'Network error or backend unreachable';

  // 1. Check for Frappe _server_messages (JSON array of message objects)
  if (data._server_messages) {
    try {
      const messages = JSON.parse(data._server_messages);
      if (Array.isArray(messages) && messages.length > 0) {
        const firstMsg = JSON.parse(messages[0]);
        if (firstMsg.message) {
          // Strip HTML tags from Frappe messages if present
          return firstMsg.message.replace(/<[^>]*>?/gm, '');
        }
      }
    } catch {
      // Fallback if parsing fails
    }
  }

  // 2. Check for data.message
  if (data.message && typeof data.message === 'string') {
    return data.message.replace(/<[^>]*>?/gm, '');
  }

  // 3. Check for data.exception or data.exc_type
  if (data.exception && typeof data.exception === 'string') {
    const parts = data.exception.split(':');
    return parts.length > 1 ? parts.slice(1).join(':').trim() : data.exception;
  }
  if (data.exc_type && typeof data.exc_type === 'string') {
    return data.exc_type;
  }

  return 'Server returned error status ' + (error.response?.status || '');
}

export const apiClient = axios.create({
  baseURL: '/',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to attach CSRF token if present
apiClient.interceptors.request.use((config) => {
  if (typeof document !== 'undefined') {
    const csrfMatch = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
    if (csrfMatch && csrfMatch[1]) {
      config.headers['X-Frappe-CSRF-Token'] = decodeURIComponent(csrfMatch[1]);
    }
  }
  return config;
});

// Response interceptor with enriched error message
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Enrich error object with clean message
    error.userMessage = parseFrappeError(error);

    if (error.response && error.response.status === 401) {
      console.warn('Session expired or unauthorized');
    }
    return Promise.reject(error);
  }
);
