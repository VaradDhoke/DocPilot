import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const createEditState = (activity) => ({
  activityName: activity.activityName || '',
  activityDate: activity.activityDate || '',
  photosLink: activity.photosLink || '',
  hrs: activity.hrs || '',
});

const ActivityList = () => {
  const { user, api } = useAuth();
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    activityName: '',
    activityDate: '',
    photosLink: '',
    hrs: '',
  });
  const [managingVolunteersId, setManagingVolunteersId] = useState(null);
  const [selectedVolunteerIds, setSelectedVolunteerIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const userMap = useMemo(
    () => Object.fromEntries(users.map((person) => [person.id, person])),
    [users]
  );

  const fetchActivities = async () => {
    const response = await api.get('/activity/my-activities');
    setActivities(response.data.data.activities);
  };

  const fetchUsers = async () => {
    const response = await api.get('/users/getUsers');
    setUsers(response.data.data);
  };

  useEffect(() => {
    const loadData = async () => {
      if (user?.role !== 'COORDINATOR') {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        await Promise.all([fetchActivities(), fetchUsers()]);
      } catch (loadError) {
        console.error('Failed to load activity management data', loadError);
        setError(loadError.response?.data?.message || 'Failed to load activities');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, api]);

  const updateActivityInState = (updatedActivity) => {
    setActivities((current) =>
      current.map((activity) =>
        activity._id === updatedActivity._id ? updatedActivity : activity
      )
    );
  };

  const handleDelete = async (id) => {
    setError('');
    setMessage('');

    try {
      await api.delete(`/activity/deleteActivity/${id}`);
      setActivities((current) => current.filter((activity) => activity._id !== id));
      if (editingId === id) {
        setEditingId(null);
      }
      if (managingVolunteersId === id) {
        setManagingVolunteersId(null);
        setSelectedVolunteerIds([]);
      }
      setMessage('Activity deleted successfully.');
    } catch (deleteError) {
      console.error('Failed to delete activity', deleteError);
      setError(deleteError.response?.data?.message || 'Failed to delete activity');
    }
  };

  const startEditing = (activity) => {
    setEditingId(activity._id);
    setEditForm(createEditState(activity));
    setMessage('');
    setError('');
  };

  const handleSave = async (activityId) => {
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const response = await api.put(`/activity/updateActivity/${activityId}`, editForm);
      updateActivityInState(response.data.data.activity);
      setEditingId(null);
      setMessage('Activity updated successfully.');
    } catch (saveError) {
      console.error('Failed to update activity', saveError);
      setError(saveError.response?.data?.message || 'Failed to update activity');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleVolunteerManager = (activity) => {
    if (managingVolunteersId === activity._id) {
      setManagingVolunteersId(null);
      setSelectedVolunteerIds([]);
      return;
    }

    setManagingVolunteersId(activity._id);
    setSelectedVolunteerIds([]);
    setMessage('');
    setError('');
  };

  const handleVolunteerSelection = (volunteerId) => {
    setSelectedVolunteerIds((current) =>
      current.includes(volunteerId)
        ? current.filter((id) => id !== volunteerId)
        : [...current, volunteerId]
    );
  };

  const handleAddVolunteers = async (activityId) => {
    if (selectedVolunteerIds.length === 0) {
      setError('Select at least one volunteer to add.');
      return;
    }

    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const response = await api.post(`/activity/addVolunteers/${activityId}`, {
        volunteers: selectedVolunteerIds,
      });
      updateActivityInState(response.data.data.activity);
      setSelectedVolunteerIds([]);
      setMessage('Volunteers added successfully.');
    } catch (addError) {
      console.error('Failed to add volunteers', addError);
      setError(addError.response?.data?.message || 'Failed to add volunteers');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveVolunteer = async (activityId, volunteerId) => {
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const response = await api.delete(`/activity/removeVolunteers/${activityId}`, {
        data: { volunteers: [volunteerId] },
      });
      updateActivityInState(response.data.data.activity);
      setMessage('Volunteer removed successfully.');
    } catch (removeError) {
      console.error('Failed to remove volunteer', removeError);
      setError(removeError.response?.data?.message || 'Failed to remove volunteer');
    } finally {
      setSubmitting(false);
    }
  };

  if (user?.role !== 'COORDINATOR') {
    return <div className="container mx-auto p-4">Access denied</div>;
  }

  if (loading) {
    return <div className="container mx-auto p-4">Loading activities...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl">My Activities</h1>
        <Link to="/create-activity" className="bg-blue-600 text-white px-4 py-2 rounded">
          Create New Activity
        </Link>
      </div>

      {message && <div className="mb-4 rounded bg-green-100 text-green-700 p-3">{message}</div>}
      {error && <div className="mb-4 rounded bg-red-100 text-red-700 p-3">{error}</div>}

      <div className="space-y-4">
        {activities.length === 0 ? (
          <div className="bg-white p-6 rounded shadow-md">
            <p>No activities found. Create one to get started.</p>
          </div>
        ) : (
          activities.map((activity) => {
            const volunteerOptions = users.filter(
              (person) => !activity.volunteers.includes(person.id)
            );

            return (
              <div key={activity._id} className="bg-white p-6 rounded shadow-md">
                {editingId === activity._id ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-gray-700 mb-1">Activity Name</label>
                      <input
                        type="text"
                        value={editForm.activityName}
                        onChange={(e) => setEditForm({ ...editForm, activityName: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-1">Activity Date</label>
                      <input
                        type="date"
                        value={editForm.activityDate}
                        onChange={(e) => setEditForm({ ...editForm, activityDate: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-1">Photos Link</label>
                      <input
                        type="url"
                        value={editForm.photosLink}
                        onChange={(e) => setEditForm({ ...editForm, photosLink: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-1">Hours</label>
                      <input
                        type="text"
                        value={editForm.hrs}
                        onChange={(e) => setEditForm({ ...editForm, hrs: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSave(activity._id)}
                        disabled={submitting}
                        className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
                      >
                        {submitting ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        disabled={submitting}
                        className="bg-gray-500 text-white px-4 py-2 rounded disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="text-left">
                      <h2 className="text-2xl mb-2">{activity.activityName}</h2>
                      <p><strong>Date:</strong> {activity.activityDate}</p>
                      <p><strong>Hours:</strong> {activity.hrs || 'Not set'}</p>
                      <p>
                        <strong>Photos:</strong>{' '}
                        {activity.photosLink ? (
                          <a
                            href={activity.photosLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 underline"
                          >
                            Open link
                          </a>
                        ) : (
                          'Not added'
                        )}
                      </p>
                      <p><strong>Volunteers:</strong> {activity.volunteers.length}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => startEditing(activity)}
                        className="bg-yellow-500 text-white px-4 py-2 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => toggleVolunteerManager(activity)}
                        className="bg-indigo-600 text-white px-4 py-2 rounded"
                      >
                        {managingVolunteersId === activity._id ? 'Close Volunteer Manager' : 'Manage Volunteers'}
                      </button>
                      <button
                        onClick={() => handleDelete(activity._id)}
                        className="bg-red-500 text-white px-4 py-2 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}

                {managingVolunteersId === activity._id && (
                  <div className="mt-6 border-t pt-6 text-left">
                    <h3 className="text-xl font-semibold mb-3">Volunteer Assignment</h3>

                    <div className="mb-6">
                      <p className="font-semibold mb-2">Current Volunteers</p>
                      {activity.volunteers.length === 0 ? (
                        <p className="text-gray-600">No volunteers assigned yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {activity.volunteers.map((volunteerId) => {
                            const volunteer = userMap[volunteerId];
                            return (
                              <div key={volunteerId} className="flex items-center justify-between border rounded p-3">
                                <div>
                                  <p className="font-medium">{volunteer?.username || volunteerId}</p>
                                  <p className="text-sm text-gray-600">{volunteer?.email || 'Email unavailable'}</p>
                                </div>
                                <button
                                  onClick={() => handleRemoveVolunteer(activity._id, volunteerId)}
                                  disabled={submitting}
                                  className="bg-red-500 text-white px-3 py-2 rounded disabled:opacity-50"
                                >
                                  Remove
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="font-semibold mb-2">Add Volunteers</p>
                      {volunteerOptions.length === 0 ? (
                        <p className="text-gray-600">Everyone is already assigned to this activity.</p>
                      ) : (
                        <>
                          <div className="grid gap-2 md:grid-cols-2">
                            {volunteerOptions.map((person) => (
                              <label key={person.id} className="flex items-center gap-2 border rounded p-3">
                                <input
                                  type="checkbox"
                                  checked={selectedVolunteerIds.includes(person.id)}
                                  onChange={() => handleVolunteerSelection(person.id)}
                                />
                                <span>
                                  {person.username}
                                  {person.email ? ` (${person.email})` : ''}
                                </span>
                              </label>
                            ))}
                          </div>
                          <button
                            onClick={() => handleAddVolunteers(activity._id)}
                            disabled={submitting}
                            className="mt-4 bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
                          >
                            {submitting ? 'Saving...' : 'Add Selected Volunteers'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ActivityList;
