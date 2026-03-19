import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Plus,
  Pencil,
  Trash2,
  UserPlus,
  UserMinus,
  Calendar,
  Clock,
  Link as LinkIcon,
  Users as UsersIcon,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { useMyActivities } from '../hooks/useActivities';
import { activityService } from '../services/activityService';

const activitySchema = z.object({
  activityName: z.string().min(1, 'Activity name is required'),
  activityDate: z.string().min(1, 'Date is required'),
  photosLink: z.string().optional(),
  hrs: z.string().optional(),
});

export default function Activities() {
  const queryClient = useQueryClient();
  const { data: activities, isLoading } = useMyActivities();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [volunteerModal, setVolunteerModal] = useState(null);
  const [volunteerIds, setVolunteerIds] = useState('');
  const [isRemoving, setIsRemoving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(activitySchema) });

  const createMutation = useMutation({
    mutationFn: (data) => activityService.registerActivity(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myActivities'] });
      toast.success('Activity created!');
      setShowCreateModal(false);
      reset();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create activity'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => activityService.updateActivity(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myActivities'] });
      toast.success('Activity updated!');
      setEditingActivity(null);
      reset();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update activity'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => activityService.deleteActivity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myActivities'] });
      toast.success('Activity deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete'),
  });

  const addVolunteersMutation = useMutation({
    mutationFn: ({ id, volunteers }) => activityService.addVolunteers(id, volunteers),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myActivities'] });
      toast.success('Volunteers added!');
      setVolunteerModal(null);
      setVolunteerIds('');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add volunteers'),
  });

  const removeVolunteersMutation = useMutation({
    mutationFn: ({ id, volunteers }) => activityService.removeVolunteers(id, volunteers),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myActivities'] });
      toast.success('Volunteers removed!');
      setVolunteerModal(null);
      setVolunteerIds('');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to remove volunteers'),
  });

  const onCreateSubmit = (data) => createMutation.mutate(data);

  const onEditSubmit = (data) => {
    updateMutation.mutate({ id: editingActivity._id || editingActivity.id, data });
  };

  const handleOpenEdit = (activity) => {
    setEditingActivity(activity);
    reset({
      activityName: activity.activityName,
      activityDate: activity.activityDate,
      photosLink: activity.photosLink || '',
      hrs: activity.hrs || '',
    });
  };

  const handleVolunteerSubmit = () => {
    const ids = volunteerIds.split(',').map((s) => s.trim()).filter(Boolean);
    if (ids.length === 0) {
      toast.error('Enter at least one user ID');
      return;
    }
    const activityId = volunteerModal._id || volunteerModal.id;
    if (isRemoving) {
      removeVolunteersMutation.mutate({ id: activityId, volunteers: ids });
    } else {
      addVolunteersMutation.mutate({ id: activityId, volunteers: ids });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header flex-row items-center justify-between">
        <div>
          <h1 className="page-title">Manage Activities</h1>
          <p className="page-subtitle">Create and manage NSS activities</p>
        </div>
        <button
          onClick={() => {
            reset({ activityName: '', activityDate: '', photosLink: '', hrs: '' });
            setShowCreateModal(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> New Activity
        </button>
      </div>

      {!activities || activities.length === 0 ? (
        <EmptyState
          title="No activities yet"
          description="Create your first NSS activity to get started"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {activities.map((act) => (
            <Card key={act._id || act.id} className="flex flex-col">
              <div className="mb-3 flex items-start justify-between">
                <h3 className="text-base font-semibold text-gray-900 leading-tight">
                  {act.activityName}
                </h3>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleOpenEdit(act)}
                    className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this activity?'))
                        deleteMutation.mutate(act._id || act.id);
                    }}
                    className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mb-4 space-y-2 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{act.activityDate || '—'}</span>
                </div>
                {act.hrs && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{act.hrs} hours</span>
                  </div>
                )}
                {act.photosLink && (
                  <div className="flex items-center gap-2">
                    <LinkIcon className="h-4 w-4" />
                    <a
                      href={act.photosLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary-600 hover:underline truncate"
                    >
                      Photos
                    </a>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <UsersIcon className="h-4 w-4" />
                  <span>{act.volunteers?.length || 0} volunteers</span>
                </div>
              </div>

              <div className="mt-auto flex gap-2 border-t border-gray-100 pt-3">
                <button
                  onClick={() => {
                    setVolunteerModal(act);
                    setIsRemoving(false);
                    setVolunteerIds('');
                  }}
                  className="btn-secondary flex-1 text-xs py-2"
                >
                  <UserPlus className="h-3.5 w-3.5" /> Add
                </button>
                <button
                  onClick={() => {
                    setVolunteerModal(act);
                    setIsRemoving(true);
                    setVolunteerIds('');
                  }}
                  className="btn-secondary flex-1 text-xs py-2"
                >
                  <UserMinus className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={showCreateModal || !!editingActivity}
        onClose={() => {
          setShowCreateModal(false);
          setEditingActivity(null);
        }}
        title={editingActivity ? 'Edit Activity' : 'Create Activity'}
      >
        <form onSubmit={handleSubmit(editingActivity ? onEditSubmit : onCreateSubmit)} className="space-y-4">
          <Input
            id="activityName"
            label="Activity Name"
            placeholder="e.g. Tree Plantation Drive"
            error={errors.activityName?.message}
            {...register('activityName')}
          />
          <Input
            id="activityDate"
            label="Date"
            type="date"
            error={errors.activityDate?.message}
            {...register('activityDate')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="hrs"
              label="Hours"
              placeholder="e.g. 4"
              error={errors.hrs?.message}
              {...register('hrs')}
            />
            <Input
              id="photosLink"
              label="Photos Link"
              placeholder="https://..."
              error={errors.photosLink?.message}
              {...register('photosLink')}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => { setShowCreateModal(false); setEditingActivity(null); }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="btn-primary"
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Spinner size="sm" className="text-white" />
              )}
              {editingActivity ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Volunteer Modal */}
      <Modal
        isOpen={!!volunteerModal}
        onClose={() => setVolunteerModal(null)}
        title={isRemoving ? 'Remove Volunteers' : 'Add Volunteers'}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Enter user IDs separated by commas for activity:{' '}
            <strong>{volunteerModal?.activityName}</strong>
          </p>
          <Input
            id="volunteerIds"
            label="User IDs"
            placeholder="id1, id2, id3"
            value={volunteerIds}
            onChange={(e) => setVolunteerIds(e.target.value)}
          />

          {/* Show current volunteers if removing */}
          {isRemoving && volunteerModal?.volunteers?.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-gray-400">Current Volunteers</p>
              <div className="flex flex-wrap gap-1.5">
                {volunteerModal.volunteers.map((v, i) => (
                  <Badge key={i} variant="gray" className="cursor-pointer" onClick={() => {
                    const ids = volunteerIds ? volunteerIds + ', ' + v : v;
                    setVolunteerIds(ids);
                  }}>
                    {v}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setVolunteerModal(null)} className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleVolunteerSubmit}
              disabled={addVolunteersMutation.isPending || removeVolunteersMutation.isPending}
              className={isRemoving ? 'btn-danger' : 'btn-primary'}
            >
              {(addVolunteersMutation.isPending || removeVolunteersMutation.isPending) && (
                <Spinner size="sm" className="text-white" />
              )}
              {isRemoving ? 'Remove' : 'Add'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
