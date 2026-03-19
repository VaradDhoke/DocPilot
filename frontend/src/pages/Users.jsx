import { useState } from 'react';
import { Search } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import { useUsers } from '../hooks/useUsers';

const roleBadgeVariant = { VOLUNTEER: 'primary', COORDINATOR: 'secondary', ADMIN: 'accent' };

export default function Users() {
  const { data: users, isLoading } = useUsers();
  const [search, setSearch] = useState('');

  const filteredUsers = users?.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q) ||
      u.branch?.toLowerCase().includes(q)
    );
  }) || [];

  const columns = [
    { key: 'username', label: 'Username' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (val) => <Badge variant={roleBadgeVariant[val] || 'gray'}>{val}</Badge>,
    },
    { key: 'year', label: 'Year' },
    { key: 'branch', label: 'Branch' },
    { key: 'div', label: 'Div' },
    { key: 'rollNo', label: 'Roll No' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Users</h1>
        <p className="page-subtitle">View and manage all registered users</p>
      </div>

      {/* Search bar */}
      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, role, branch…"
          className="input-field pl-10"
        />
      </div>

      <DataTable
        columns={columns}
        data={filteredUsers}
        loading={isLoading}
        emptyMessage="No users found"
      />
    </div>
  );
}
