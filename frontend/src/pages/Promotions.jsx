import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { CheckCircle, Clock, Shield } from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { usePromotionRequests } from '../hooks/useUsers';
import { userService } from '../services/userService';

export default function Promotions() {
  const queryClient = useQueryClient();
  const { data: requests, isLoading } = usePromotionRequests();

  const approveMutation = useMutation({
    mutationFn: ({ userId, requestIndex }) =>
      userService.approvePromotion(userId, requestIndex),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['promotionRequests'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success(res.data.message || 'Promotion approved!');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to approve promotion');
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Promotion Requests</h1>
        <p className="page-subtitle">Review and approve role promotion requests</p>
      </div>

      {!requests || requests.length === 0 ? (
        <EmptyState
          icon={Shield}
          title="No pending requests"
          description="There are no promotion requests to review right now"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {requests.map((req, idx) => (
            <Card key={`${req.userId}-${req.requestIndex}`}>
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold text-gray-900">{req.username}</h3>
                  <p className="text-sm text-gray-500">{req.email}</p>
                </div>
                <Badge variant="accent">Pending</Badge>
              </div>

              <div className="mb-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Current Role</span>
                  <Badge variant="gray">{req.currentRole}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Requested Role</span>
                  <Badge variant="secondary">{req.requestedRole}</Badge>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <Clock className="h-3.5 w-3.5" />
                  <span className="text-xs">
                    Applied {new Date(req.appliedAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <Clock className="h-3.5 w-3.5" />
                  <span className="text-xs">
                    Expires {new Date(req.expiresAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                onClick={() =>
                  approveMutation.mutate({
                    userId: req.userId,
                    requestIndex: req.requestIndex,
                  })
                }
                disabled={approveMutation.isPending}
                className="btn-success w-full"
              >
                {approveMutation.isPending ? (
                  <Spinner size="sm" className="text-white" />
                ) : (
                  <CheckCircle className="h-4 w-4" />
                )}
                Approve Promotion
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
