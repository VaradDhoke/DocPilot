import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold">DocPilot</Link>
        <div className="flex space-x-4">
          {user ? (
            <>
              <Link to="/dashboard" className="hover:underline">Dashboard</Link>
              {user.role === 'COORDINATOR' && <Link to="/activities" className="hover:underline">Activities</Link>}
              {(user.role === 'COORDINATOR' || user.role === 'ADMIN') && <Link to="/users" className="hover:underline">Users</Link>}
              {user.role === 'ADMIN' && <Link to="/promotion-requests" className="hover:underline">Promotion Requests</Link>}
              <span>Welcome, {user.role}</span>
              <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:underline">Login</Link>
              <Link to="/register" className="hover:underline">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;