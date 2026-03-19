import { useQuery } from '@tanstack/react-query';
import { userService } from '../services/userService';

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const res = await userService.getDashboard();
      return res.data.data.user;
    },
  });
}

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await userService.getUsers();
      return res.data.data;
    },
  });
}

export function useUserActivities(userId) {
  return useQuery({
    queryKey: ['userActivities', userId],
    queryFn: async () => {
      const res = await userService.getUserActivities(userId);
      return res.data.data.activities;
    },
    enabled: !!userId,
  });
}

export function usePromotionRequests() {
  return useQuery({
    queryKey: ['promotionRequests'],
    queryFn: async () => {
      const res = await userService.getPromotionRequests();
      return res.data.data.requests;
    },
  });
}
