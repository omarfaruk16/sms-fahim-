import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);

        originalRequest.headers.Authorization = `Bearer ${access}`;
        return axios(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  login: (email, password) =>
    api.post('/auth/login/', { email, password }),
  
  registerTeacher: (data) =>
    api.post('/users/register/teacher/', data),
  
  registerStudent: (data) =>
    api.post('/users/register/student/', data),
  
  getProfile: () =>
    api.get('/users/profile/'),
  
  updateProfile: (data) =>
    api.put('/users/profile/', data),
};

// Classes APIs
export const classAPI = {
  getAll: () => api.get('/classes/'),
  getOne: (id) => api.get(`/classes/${id}/`),
  create: (data) => api.post('/classes/', data),
  update: (id, data) => api.put(`/classes/${id}/`, data),
  delete: (id) => api.delete(`/classes/${id}/`),
};

// Notices APIs
export const noticeAPI = {
  getAll: () => api.get('/notices/'),
  getOne: (id) => api.get(`/notices/${id}/`),
  create: (data) => api.post('/notices/', data),
  update: (id, data) => api.put(`/notices/${id}/`, data),
  delete: (id) => api.delete(`/notices/${id}/`),
};

// Results APIs
export const resultAPI = {
  getAll: () => api.get('/results/'),
  getOne: (id) => api.get(`/results/${id}/`),
  create: (data) => api.post('/results/', data),
  update: (id, data) => api.put(`/results/${id}/`, data),
  delete: (id) => api.delete(`/results/${id}/`),
};

// Materials APIs
export const materialAPI = {
  getAll: () => api.get('/materials/'),
  getOne: (id) => api.get(`/materials/${id}/`),
  create: (data) => api.post('/materials/', data),
  update: (id, data) => api.put(`/materials/${id}/`, data),
  delete: (id) => api.delete(`/materials/${id}/`),
};

// Teachers APIs
export const teacherAPI = {
  getAll: () => api.get('/users/teachers/'),
  getPending: () => api.get('/users/teachers/pending/'),
  approve: (id) => api.post(`/users/teachers/${id}/approve/`),
  reject: (id) => api.post(`/users/teachers/${id}/reject/`),
  assignClasses: (id, class_ids) =>
    api.post(`/users/teachers/${id}/assign_classes/`, { class_ids }),
};

// Students APIs
export const studentAPI = {
  getAll: () => api.get('/users/students/'),
  getPending: () => api.get('/users/students/pending/'),
  approve: (id) => api.post(`/users/students/${id}/approve/`),
  reject: (id) => api.post(`/users/students/${id}/reject/`),
  changeClass: (id, class_id) =>
    api.post(`/users/students/${id}/change_class/`, { class_id }),
};

// Fees APIs
export const feeAPI = {
  getAll: () => api.get('/fees/'),
  getMyFees: () => api.get('/fees/my_fees/'),
  getOne: (id) => api.get(`/fees/${id}/`),
  getStudents: (id) => api.get(`/fees/${id}/students/`),
  create: (data) => api.post('/fees/', data),
  update: (id, data) => api.put(`/fees/${id}/`, data),
  delete: (id) => api.delete(`/fees/${id}/`),
};

// Payments APIs
export const paymentAPI = {
  getAll: () => api.get('/payments/'),
  getPending: () => api.get('/payments/pending/'),
  create: (data) => api.post('/payments/', data),
  approve: (id) => api.post(`/payments/${id}/approve/`),
  reject: (id, notes) => api.post(`/payments/${id}/reject/`, { notes }),
};

export default api;
