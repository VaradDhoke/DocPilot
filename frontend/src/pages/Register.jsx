import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    year: '',
    branch: '',
    div: '',
    rollNo: '',
  });
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await register(formData);
    if (result.success) {
      navigate('/login');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-96">
        <h2 className="text-2xl mb-4">Register</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <div className="mb-4">
          <label className="block text-gray-700">Username</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Year (optional)</label>
          <select name="year" value={formData.year} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded">
            <option value="">Select Year</option>
            <option value="SE">SE</option>
            <option value="TE">TE</option>
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Branch (optional)</label>
          <select name="branch" value={formData.branch} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded">
            <option value="">Select Branch</option>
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
          <label className="block text-gray-700">Division (optional)</label>
          <select name="div" value={formData.div} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded">
            <option value="">Select Division</option>
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Roll No (optional)</label>
          <input
            type="text"
            name="rollNo"
            value={formData.rollNo}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
          />
        </div>
        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded">Register</button>
        <p className="mt-4 text-center">
          Already have an account? <Link to="/login" className="text-blue-600">Login</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;