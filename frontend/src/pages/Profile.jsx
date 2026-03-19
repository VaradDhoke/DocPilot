import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Save, ArrowUpCircle } from 'lucide-react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import { useAuth } from '../hooks/useAuth';
import { useDashboard } from '../hooks/useUsers';
import { userService } from '../services/userService';

const profileSchema = z.object({
  year: z.string().optional(),
  branch: z.string().optional(),
  div: z.string().optional(),
  rollNo: z.string().optional(),
});

const yearOptions = [
  { value: 'SE', label: 'SE (Second Year)' },
  { value: 'TE', label: 'TE (Third Year)' },
];

const branchOptions = [
  { value: 'COMPS', label: 'Computer Science' },
  { value: 'AI&DS', label: 'AI & Data Science' },
  { value: 'IT', label: 'Information Technology' },
  { value: 'MECH', label: 'Mechanical' },
  { value: 'CHEM', label: 'Chemical' },
  { value: 'CIVIL', label: 'Civil' },
  { value: 'CIVIL&INFRA', label: 'Civil & Infrastructure' },
  { value: 'EXTC', label: 'Electronics & Telecomm' },
];

const divOptions = [
  { value: 'A', label: 'Division A' },
  { value: 'B', label: 'Division B' },
  { value: 'C', label: 'Division C' },
];

const roleBadgeVariant = { VOLUNTEER: 'primary', COORDINATOR: 'secondary', ADMIN: 'accent' };

export default function Profile() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useDashboard();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => userService.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Profile updated successfully');
      setIsEditing(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    },
  });

  const promotionMutation = useMutation({
    mutationFn: () => userService.applyPromotion(),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(res.data.message || 'Promotion request submitted!');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to apply for promotion');
    },
  });

  const onSubmit = (data) => {
    // Only send filled fields
    const filtered = {};
    Object.entries(data).forEach(([key, val]) => {
      if (val && val !== 'N/A' && val !== '') filtered[key] = val;
    });
    if (Object.keys(filtered).length === 0) {
      toast.error('No changes to save');
      return;
    }
    updateMutation.mutate(filtered);
  };

  const handleEditClick = () => {
    reset({
      year: profile?.year !== 'N/A' ? profile?.year || '' : '',
      branch: profile?.branch !== 'N/A' ? profile?.branch || '' : '',
      div: profile?.div !== 'N/A' ? profile?.div || '' : '',
      rollNo: profile?.rollNo !== 'N/A' ? profile?.rollNo || '' : '',
    });
    setIsEditing(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  const nextRole = user?.role === 'VOLUNTEER' ? 'COORDINATOR' : user?.role === 'COORDINATOR' ? 'ADMIN' : null;
  const hasActivePending = profile?.promotionRequests?.some(
    (r) => r.status === 'PENDING' && new Date() < new Date(r.expiresAt)
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Manage your account details</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile card */}
        <div className="lg:col-span-2">
          <Card>
            <Card.Header>
              <Card.Title>Personal Information</Card.Title>
              {!isEditing && (
                <button onClick={handleEditClick} className="btn-secondary text-xs">
                  Edit
                </button>
              )}
            </Card.Header>

            {isEditing ? (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select
                    id="year"
                    label="Academic Year"
                    options={yearOptions}
                    placeholder="Select year"
                    error={errors.year?.message}
                    {...register('year')}
                  />
                  <Select
                    id="branch"
                    label="Branch"
                    options={branchOptions}
                    placeholder="Select branch"
                    error={errors.branch?.message}
                    {...register('branch')}
                  />
                  <Select
                    id="div"
                    label="Division"
                    options={divOptions}
                    placeholder="Select division"
                    error={errors.div?.message}
                    {...register('div')}
                  />
                  <Input
                    id="rollNo"
                    label="Roll Number"
                    placeholder="e.g. 42"
                    error={errors.rollNo?.message}
                    {...register('rollNo')}
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={updateMutation.isPending} className="btn-primary">
                    {updateMutation.isPending ? <Spinner size="sm" className="text-white" /> : <Save className="h-4 w-4" />}
                    Save changes
                  </button>
                  <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <InfoRow label="Username" value={profile?.username} />
                <InfoRow label="Email" value={profile?.email} />
                <InfoRow label="Year" value={profile?.year} />
                <InfoRow label="Branch" value={profile?.branch} />
                <InfoRow label="Division" value={profile?.div} />
                <InfoRow label="Roll No" value={profile?.rollNo} />
              </div>
            )}
          </Card>
        </div>

        {/* Role & Promotion */}
        <div className="space-y-6">
          <Card>
            <Card.Header>
              <Card.Title>Role</Card.Title>
            </Card.Header>
            <div className="flex items-center gap-3">
              <Badge variant={roleBadgeVariant[profile?.role]} className="text-base px-3 py-1">
                {profile?.role}
              </Badge>
            </div>
            {nextRole && (
              <div className="mt-5 border-t border-gray-100 pt-5">
                <p className="mb-3 text-sm text-gray-500">
                  Apply to become a <strong>{nextRole}</strong>
                </p>
                <button
                  onClick={() => promotionMutation.mutate()}
                  disabled={promotionMutation.isPending || hasActivePending}
                  className="btn-success w-full"
                >
                  {promotionMutation.isPending ? (
                    <Spinner size="sm" className="text-white" />
                  ) : (
                    <ArrowUpCircle className="h-4 w-4" />
                  )}
                  {hasActivePending ? 'Request Pending' : 'Apply for Promotion'}
                </button>
              </div>
            )}
          </Card>

          <Card>
            <Card.Header>
              <Card.Title>Account</Card.Title>
            </Card.Header>
            <div className="space-y-2 text-sm text-gray-500">
              <p>
                Member since{' '}
                <span className="font-medium text-gray-700">
                  {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}
                </span>
              </p>
              <p>
                Last updated{' '}
                <span className="font-medium text-gray-700">
                  {profile?.updatedAt ? new Date(profile.updatedAt).toLocaleDateString() : '—'}
                </span>
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-gray-50 py-2 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value || '—'}</span>
    </div>
  );
}
