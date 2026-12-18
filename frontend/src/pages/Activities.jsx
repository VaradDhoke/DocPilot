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
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { useMyActivities } from '../hooks/useActivities';
import { activityService } from '../services/activityService';
import { useUsers } from '../hooks/useUsers';

const activitySchema = z.object({
  activityName: z.string().min(1, 'Activity name is required'),
  activityDate: z.string().min(1, 'Date is required'),
  photosLink: z.string().optional(),
  hrs: z.string().optional(),
});

export default function Activities() {
  const queryClient = useQueryClient();
  const { data: activities, isLoading } = useMyActivities();
  const { data: userData } = useUsers();
  const assignableUsers = (userData?.users || userData || []).filter((user) =>
    ['VOLUNTEER', 'COORDINATOR'].includes(user.role)
  );
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [volunteerModal, setVolunteerModal] = useState(null);
  const [volunteerSearch, setVolunteerSearch] = useState('');
  const [selectedVolunteers, setSelectedVolunteers] = useState([]);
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
      setVolunteerSearch('');
      setSelectedVolunteers([]);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add volunteers'),
  });

  const removeVolunteersMutation = useMutation({
    mutationFn: ({ id, volunteers }) => activityService.removeVolunteers(id, volunteers),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['myActivities'] });
      const removedIds = new Set(variables.volunteers.map(String));
      setVolunteerModal((current) => current && ({
        ...current,
        volunteers: (current.volunteers || []).filter((person) =>
          !removedIds.has(String(person?._id || person?.id || person))
        ),
      }));
      toast.success('Person removed from activity');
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
    const ids = selectedVolunteers.map((volunteer) => volunteer.id || volunteer._id);
    if (ids.length === 0) {
      toast.error('Select at least one volunteer');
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
                    setVolunteerSearch('');
                    setSelectedVolunteers([]);
                  }}
                  className="btn-secondary flex-1 text-xs py-2"
                >
                  <UserPlus className="h-3.5 w-3.5" /> Add
                </button>
                <button
                  onClick={() => {
                    setVolunteerModal(act);
                    setIsRemoving(true);
                    setVolunteerSearch('');
                    setSelectedVolunteers([]);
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
            {isRemoving ? 'People assigned to activity: ' : 'Search by name and select people for activity: '}
            <strong>{volunteerModal?.activityName}</strong>
          </p>
          {!isRemoving && <div className="relative">
            <Input
              id="volunteerSearch"
              label="Volunteers"
              placeholder="Type a volunteer name..."
              value={volunteerSearch}
              onChange={(e) => setVolunteerSearch(e.target.value)}
            />
            {volunteerSearch.trim() && (
              <div className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                {assignableUsers
                  .filter((user) => user.username?.toLowerCase().includes(volunteerSearch.trim().toLowerCase()))
                  .filter((user) => isRemoving
                    ? (volunteerModal?.volunteers || []).some((id) => String(id?._id || id) === String(user.id || user._id))
                    : true)
                  .filter((user) => !selectedVolunteers.some((selected) => String(selected.id || selected._id) === String(user.id || user._id)))
                  .slice(0, 8)
                  .map((user) => (
                    <button
                      type="button"
                      key={user.id || user._id}
                      onClick={() => { setSelectedVolunteers((current) => [...current, user]); setVolunteerSearch(''); }}
                      className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-50"
                    >
                      <span className="font-medium text-gray-900">{user.username}</span>
                      <span className="ml-2 text-gray-500">{user.role === 'COORDINATOR' ? 'Coordinator' : 'Volunteer'} · {user.email}</span>
                    </button>
                  ))}
                {!assignableUsers.some((user) => user.username?.toLowerCase().includes(volunteerSearch.trim().toLowerCase())) && (
                  <p className="px-3 py-2 text-sm text-gray-500">No matching users found</p>
                )}
              </div>
            )}
          </div>}
          {!isRemoving && selectedVolunteers.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedVolunteers.map((volunteer) => (
                <button type="button" key={volunteer.id || volunteer._id} onClick={() => setSelectedVolunteers((current) => current.filter((item) => (item.id || item._id) !== (volunteer.id || volunteer._id)))} className="rounded-full bg-primary-50 px-3 py-1 text-sm text-primary-700">
                  {volunteer.username} ×
                </button>
              ))}
            </div>
          )}

          {isRemoving && (
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {(volunteerModal?.volunteers || []).map((person) => {
                const personId = String(person?._id || person?.id || person);
                const user = assignableUsers.find((item) => String(item.id || item._id) === personId);
                return (
                  <div key={personId} className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user?.username || 'Unknown user'}</p>
                      {user && <p className="text-xs text-gray-500">{user.role === 'COORDINATOR' ? 'Coordinator' : 'Volunteer'} · {user.email}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeVolunteersMutation.mutate({
                        id: volunteerModal._id || volunteerModal.id,
                        volunteers: [personId],
                      })}
                      disabled={removeVolunteersMutation.isPending}
                      className="btn-danger px-3 py-1.5 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
              {(!volunteerModal?.volunteers || volunteerModal.volunteers.length === 0) && (
                <p className="py-3 text-center text-sm text-gray-500">No one is assigned to this activity.</p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setVolunteerModal(null)} className="btn-secondary">
              Cancel
            </button>
            {!isRemoving && <button
              type="button"
              onClick={handleVolunteerSubmit}
              disabled={addVolunteersMutation.isPending || removeVolunteersMutation.isPending}
              className="btn-primary"
            >
              {addVolunteersMutation.isPending && (
                <Spinner size="sm" className="text-white" />
              )}
              Add
            </button>}
          </div>
        </div>
      </Modal>
    </div>
  );
}
