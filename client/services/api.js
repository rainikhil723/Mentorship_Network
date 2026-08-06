import axios from 'axios';

// NOTE: Apna port check kar lena (5000 ya 5001 jo bhi aapka backend chal raha ho)
const API_URL = 'https://sangat.onrender.com/api';

const API = axios.create({
  baseURL: API_URL,
});

// Ye interceptor automatic token attach kar dega har request me
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// Aapki Nayi APIs Profile aur AI ke liye
export const getUserProfile = async () => API.get('/users/profile');
export const updateUserProfile = async (userData) => API.put('/users/profile', userData);
export const getAIAdvice = async (prompt) => API.post('/ai/advice', { prompt });

export default API;