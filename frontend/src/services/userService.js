import api from '../api/axios';

export const userService = {
  getDashboard: () => api.get('/users/getUserDashboard'),
  updateProfile: (data) => api.put('/users/updateProfile', data),
  getUsers: () => api.get('/users/getUsers'),
  getUserActivities: (userId) => api.get(`/users/${userId}/activities`),
  applyPromotion: () => api.post('/users/apply-promotion'),
  getPromotionRequests: () => api.get('/users/promotion-requests'),
  approvePromotion: (userId, requestIndex) =>
    api.post(`/users/approve-promotion/${userId}`, { requestIndex }),
};
