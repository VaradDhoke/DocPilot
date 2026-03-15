import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const ActivityList = () => {
  const { user, api } = useAuth();
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    // Note: Backend doesn't have an endpoint to get activities for coordinator.
    // This would need to be added, e.g., /activities/getMyActivities
    // For now, placeholder
    setActivities([]);
  }, [user, api]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/activity/deleteActivity/${id}`);
      setActivities(activities.filter(a => a.id !== id));
    } catch (error) {
      console.error('Failed to delete activity', error);
    }
  };

  if (user?.role !== 'COORDINATOR') {
    return <div className="container mx-auto p-4">Access denied</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl mb-6">My Activities</h1>
      <a href="/create-activity" className="bg-blue-600 text-white p-2 rounded mb-4 inline-block">Create New Activity</a>
      <div className="bg-white p-6 rounded shadow-md">
        {activities.length === 0 ? (
          <p>No activities found. Create one!</p>
        ) : (
          <ul>
            {activities.map((activity) => (
              <li key={activity.id} className="border-b py-4 flex justify-between">
                <div>
                  <h3 className="font-bold">{activity.activityName}</h3>
                  <p>Date: {activity.activityDate}</p>
                  <p>Volunteers: {activity.volunteers.length}</p>
                </div>
                <div>
                  <button className="bg-yellow-500 text-white p-1 rounded mr-2">Edit</button>
                  <button onClick={() => handleDelete(activity.id)} className="bg-red-500 text-white p-1 rounded">Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ActivityList;