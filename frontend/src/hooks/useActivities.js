import { useQuery } from '@tanstack/react-query';
import { activityService } from '../services/activityService';

export function useMyActivities() {
  return useQuery({
    queryKey: ['myActivities'],
    queryFn: async () => {
      const res = await activityService.getMyActivities();
      return res.data.data.activities;
    },
  });
}
