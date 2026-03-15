import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const UserList = () => {
  const { user, api } = useAuth();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/users/getUsers');
        setUsers(response.data.data);
      } catch (error) {
        console.error('Failed to fetch users', error);
      }
    };
    if (user?.role === 'COORDINATOR' || user?.role === 'ADMIN') {
      fetchUsers();
    }
  }, [user, api]);

  if (user?.role !== 'COORDINATOR' && user?.role !== 'ADMIN') {
    return <div className="container mx-auto p-4">Access denied</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl mb-6">Users</h1>
      <div className="bg-white p-6 rounded shadow-md">
        {users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <ul>
            {users.map((u) => (
              <li key={u.id} className="border-b py-2">
                <p><strong>{u.username}</strong> - {u.email}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default UserList;