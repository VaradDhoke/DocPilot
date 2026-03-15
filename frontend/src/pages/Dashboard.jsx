import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, api } = useAuth();
  const [profile, setProfile] = useState({});
  const [activities, setActivities] = useState([]);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [promotionMessage, setPromotionMessage] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await api.get('/users/getUserDashboard');
        setProfile(profileRes.data.data.user);
        setEditData(profileRes.data.data.user);

        const activitiesRes = await api.get(`/users/${user.id}/activities`);
        setActivities(activitiesRes.data.data.activities);
      } catch (error) {
        console.error('Failed to fetch data', error);
      }
    };
    if (user) fetchData();
  }, [user, api]);

  const handleUpdate = async () => {
    try {
      await api.put('/users/updateProfile', editData);
      setProfile(editData);
      setEditing(false);
    } catch (error) {
      console.error('Failed to update profile', error);
    }
  };

  const handleApplyPromotion = async () => {
    try {
      const response = await api.post('/users/apply-promotion');
      setPromotionMessage(response.data.message);
      // Refresh profile data to show updated promotion requests
      const profileRes = await api.get('/users/getUserDashboard');
      setProfile(profileRes.data.data.user);
    } catch (error) {
      console.error('Failed to apply for promotion', error);
      setPromotionMessage(error.response?.data?.message || 'Failed to apply for promotion');
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl mb-6">Dashboard</h1>
      <div className="bg-white p-6 rounded shadow-md mb-6">
        <h2 className="text-2xl mb-4">Profile</h2>
        {editing ? (
          <div>
            <div className="mb-4">
              <label>Year</label>
              <select value={editData.year || ''} onChange={(e) => setEditData({ ...editData, year: e.target.value })} className="w-full p-2 border">
                <option value="">Select</option>
                <option value="SE">SE</option>
                <option value="TE">TE</option>
              </select>
            </div>
            <div className="mb-4">
              <label>Branch</label>
              <select value={editData.branch || ''} onChange={(e) => setEditData({ ...editData, branch: e.target.value })} className="w-full p-2 border">
                <option value="">Select</option>
                <option value="COMPS">COMPS</option>
                <option value="AI&DS">AI&DS</option>
                <option value="IT">IT</option>
                <option value="MECH">MECH</option>
                <option value="CHEM">CHEM</option>
                <option value="CIVIL">CIVIL</option>
                <option value="CIVIL&INFRA">CIVIL&INFRA</option>
                <option value="EXTC">EXTC</option>
              </select>
            </div>
            <div className="mb-4">
              <label>Division</label>
              <select value={editData.div || ''} onChange={(e) => setEditData({ ...editData, div: e.target.value })} className="w-full p-2 border">
                <option value="">Select</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
            </div>
            <div className="mb-4">
              <label>Roll No</label>
              <input value={editData.rollNo || ''} onChange={(e) => setEditData({ ...editData, rollNo: e.target.value })} className="w-full p-2 border" />
            </div>
            <button onClick={handleUpdate} className="bg-blue-600 text-white p-2 rounded mr-2">Save</button>
            <button onClick={() => setEditing(false)} className="bg-gray-500 text-white p-2 rounded">Cancel</button>
          </div>
        ) : (
          <div>
            <p><strong>Username:</strong> {profile.username}</p>
            <p><strong>Email:</strong> {profile.email}</p>
            <p><strong>Role:</strong> {profile.role}</p>
            <p><strong>Year:</strong> {profile.year || 'N/A'}</p>
            <p><strong>Branch:</strong> {profile.branch || 'N/A'}</p>
            <p><strong>Division:</strong> {profile.div || 'N/A'}</p>
            <p><strong>Roll No:</strong> {profile.rollNo || 'N/A'}</p>
            <button onClick={() => setEditing(true)} className="bg-blue-600 text-white p-2 rounded mt-4">Edit Profile</button>
          </div>
        )}
      </div>

      {/* Promotion Section */}
      {(profile.role === 'VOLUNTEER' || profile.role === 'COORDINATOR') && (
        <div className="bg-white p-6 rounded shadow-md mb-6">
          <h2 className="text-2xl mb-4">Promotion</h2>
          <div className="mb-4">
            <p><strong>Current Role:</strong> {profile.role}</p>
            {profile.role === 'VOLUNTEER' && <p>You can apply to become a COORDINATOR.</p>}
            {profile.role === 'COORDINATOR' && <p>You can apply to become an ADMIN.</p>}
          </div>

          {/* Current Promotion Requests */}
          {profile.promotionRequests && profile.promotionRequests.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2">Current Promotion Requests:</h3>
              <ul>
                {profile.promotionRequests.map((request, index) => (
                  <li key={index} className="border p-2 mb-2 rounded">
                    <p><strong>Requested Role:</strong> {request.requestedRole}</p>
                    <p><strong>Status:</strong> {request.status}</p>
                    <p><strong>Applied At:</strong> {new Date(request.appliedAt).toLocaleString()}</p>
                    <p><strong>Expires At:</strong> {new Date(request.expiresAt).toLocaleString()}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Apply Button */}
          <button
            onClick={handleApplyPromotion}
            className="bg-green-600 text-white p-2 rounded hover:bg-green-700"
            disabled={profile.promotionRequests?.some(req => req.status === 'PENDING' && new Date() < new Date(req.expiresAt))}
          >
            Apply for Promotion
          </button>

          {promotionMessage && (
            <p className={`mt-2 ${promotionMessage.includes('successfully') ? 'text-green-600' : 'text-red-600'}`}>
              {promotionMessage}
            </p>
          )}
        </div>
      )}

      {user?.role === 'COORDINATOR' && (
        <div className="mb-6">
          <Link to="/activities" className="bg-green-600 text-white p-2 rounded">Manage Activities</Link>
        </div>
      )}
      <div className="bg-white p-6 rounded shadow-md">
        <h2 className="text-2xl mb-4">My Activities</h2>
        {activities.length === 0 ? (
          <p>No activities found.</p>
        ) : (
          <ul>
            {activities.map((activity) => (
              <li key={activity.id} className="border-b py-2">
                <h3 className="font-bold">{activity.activityName}</h3>
                <p>{activity.description}</p>
                <p>Date: {activity.date}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dashboard;