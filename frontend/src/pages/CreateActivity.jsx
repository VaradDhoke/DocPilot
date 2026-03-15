import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CreateActivity = () => {
  const { api } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    activityName: '',
    activityDate: '',
    photosLink: '',
    hrs: '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/activity/registerActivity', formData);
      navigate('/activities');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create activity');
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl mb-6">Create Activity</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md max-w-md">
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <div className="mb-4">
          <label className="block text-gray-700">Activity Name</label>
          <input
            type="text"
            name="activityName"
            value={formData.activityName}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Activity Date</label>
          <input
            type="date"
            name="activityDate"
            value={formData.activityDate}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Photos Link</label>
          <input
            type="url"
            name="photosLink"
            value={formData.photosLink}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Hours</label>
          <input
            type="text"
            name="hrs"
            value={formData.hrs}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
          />
        </div>
        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded">Create Activity</button>
      </form>
    </div>
  );
};

export default CreateActivity;