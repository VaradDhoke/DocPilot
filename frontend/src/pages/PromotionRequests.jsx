import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const PromotionRequests = () => {
  const { user, api } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchRequests();
    }
  }, [user, api]);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/users/promotion-requests');
      setRequests(response.data.data.requests);
    } catch (error) {
      console.error('Failed to fetch promotion requests', error);
      setMessage('Failed to fetch promotion requests');
    }
  };

  const handleApprove = async (userId, requestIndex, username, requestedRole) => {
    setLoading(true);
    try {
      await api.post(`/users/approve-promotion/${userId}`, { requestIndex });
      setMessage(`Successfully promoted ${username} to ${requestedRole}`);
      // Refresh the requests list
      await fetchRequests();
    } catch (error) {
      console.error('Failed to approve promotion', error);
      setMessage(error.response?.data?.message || 'Failed to approve promotion');
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'ADMIN') {
    return <div className="container mx-auto p-4">Access denied. Admin privileges required.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl mb-6">Promotion Requests</h1>

      {message && (
        <div className={`mb-4 p-4 rounded ${message.includes('Successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <div className="bg-white p-6 rounded shadow-md">
        {requests.length === 0 ? (
          <p>No pending promotion requests.</p>
        ) : (
          <div className="space-y-4">
            {requests.map((request, index) => (
              <div key={`${request.userId}-${request.requestIndex}`} className="border p-4 rounded">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg">{request.username}</h3>
                    <p className="text-gray-600">{request.email}</p>
                    <p><strong>Current Role:</strong> {request.currentRole}</p>
                    <p><strong>Requested Role:</strong> {request.requestedRole}</p>
                    <p><strong>Applied At:</strong> {new Date(request.appliedAt).toLocaleString()}</p>
                    <p><strong>Expires At:</strong> {new Date(request.expiresAt).toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => handleApprove(request.userId, request.requestIndex, request.username, request.requestedRole)}
                    disabled={loading}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                  >
                    {loading ? 'Approving...' : 'Approve'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PromotionRequests;