import api from '../api/axios';

export const activityService = {
  getMyActivities: () => api.get('/activity/my-activities'),
  registerActivity: (data) => api.post('/activity/registerActivity', data),
  updateActivity: (activityId, data) =>
    api.put(`/activity/updateActivity/${activityId}`, data),
  deleteActivity: (id) => api.delete(`/activity/deleteActivity/${id}`),
  addVolunteers: (activityId, volunteers) =>
    api.post(`/activity/addVolunteers/${activityId}`, { volunteers }),
  removeVolunteers: (activityId, volunteers) =>
    api.delete(`/activity/removeVolunteers/${activityId}`, { data: { volunteers } }),
};
