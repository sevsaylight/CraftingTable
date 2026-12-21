import axios from 'axios';
import { auth } from '../firebase';

export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: `${API_ORIGIN}/api`,
});

apiClient.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  if (url.startsWith('/media/') || url.startsWith('/assets/')) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
    const details = Object.values(data.fieldErrors).filter(Boolean).join(' ');
    if (details) return details;
  }
  return data?.message || error?.message || fallback;
}

export default apiClient;
