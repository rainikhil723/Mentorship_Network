import axios from 'axios';

// Backend ka base URL setup
const API = axios.create({
  baseURL: 'http://localhost:5001/api',
});

// Interceptor: Har outgoing request mein token automatic attach ho jayega
//YE MIDDLEWARE KO TOKEN DEGA HAR REQUEST KE LIYE
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;