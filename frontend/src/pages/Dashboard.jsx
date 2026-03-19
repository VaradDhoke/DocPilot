import { Activity, Users, Clock, TrendingUp } from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import { useAuth } from '../hooks/useAuth';
import { useDashboard } from '../hooks/useUsers';

const roleBadgeVariant = { VOLUNTEER: 'primary', COORDINATOR: 'secondary', ADMIN: 'accent' };

export default function Dashboard() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useDashboard();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  const hasActivePendingRequest = profile?.promotionRequests?.some(
    (r) => r.status === 'PENDING' && new Date() < new Date(r.expiresAt)
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back, {profile?.username || 'User'}</p>
      </div>

      {/* Stats grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Activity}
          label="Role"
          value={profile?.role || '—'}
          color="bg-primary-50 text-primary-600"
        />
        <StatCard
          icon={Users}
          label="Branch"
          value={profile?.branch || 'Not set'}
          color="bg-secondary-50 text-secondary-600"
        />
        <StatCard
          icon={Clock}
          label="Year"
          value={profile?.year || 'Not set'}
          color="bg-accent-50 text-accent-600"
        />
        <StatCard
          icon={TrendingUp}
          label="Division"
          value={profile?.div || 'Not set'}
          color="bg-purple-50 text-purple-600"
        />
      </div>

      {/* Profile overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <Card.Header>
            <Card.Title>Profile Information</Card.Title>
            <Badge variant={roleBadgeVariant[profile?.role] || 'gray'}>{profile?.role}</Badge>
          </Card.Header>
          <div className="space-y-3">
            <InfoRow label="Username" value={profile?.username} />
            <InfoRow label="Email" value={profile?.email} />
            <InfoRow label="Roll No" value={profile?.rollNo} />
            <InfoRow label="Branch" value={profile?.branch} />
            <InfoRow label="Year" value={profile?.year} />
            <InfoRow label="Division" value={profile?.div} />
          </div>
        </Card>

        <Card>
          <Card.Header>
            <Card.Title>Promotion Status</Card.Title>
          </Card.Header>
          {user?.role === 'ADMIN' ? (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Badge variant="accent">ADMIN</Badge>
              <span>You have the highest role</span>
            </div>
          ) : hasActivePendingRequest ? (
            <div className="space-y-3">
              {profile.promotionRequests
                .filter((r) => r.status === 'PENDING' && new Date() < new Date(r.expiresAt))
                .map((req, i) => (
                  <div key={i} className="rounded-lg border border-accent-200 bg-accent-50 p-4">
                    <p className="text-sm font-medium text-accent-800">
                      Pending promotion to <strong>{req.requestedRole}</strong>
                    </p>
                    <p className="mt-1 text-xs text-accent-600">
                      Applied: {new Date(req.appliedAt).toLocaleString()} • Expires: {new Date(req.expiresAt).toLocaleString()}
                    </p>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-sm text-gray-500">
              <p>
                Current role: <Badge variant={roleBadgeVariant[profile?.role]}>{profile?.role}</Badge>
              </p>
              <p className="mt-2">
                Visit your <a href="/profile" className="font-medium text-primary-600 hover:underline">profile</a> to apply for a promotion.
              </p>
            </div>
          )}

          {/* Past requests */}
          {profile?.promotionRequests?.filter((r) => r.status !== 'PENDING').length > 0 && (
            <div className="mt-4 border-t border-gray-100 pt-4">
              <p className="mb-2 text-xs font-semibold uppercase text-gray-400">Past Requests</p>
              <div className="space-y-2">
                {profile.promotionRequests
                  .filter((r) => r.status !== 'PENDING')
                  .slice(-3)
                  .map((req, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">→ {req.requestedRole}</span>
                      <Badge variant={req.status === 'APPROVED' ? 'secondary' : 'danger'}>
                        {req.status}
                      </Badge>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <Card className="flex items-center gap-4">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-xs font-medium uppercase text-gray-400">{label}</p>
        <p className="text-lg font-semibold text-gray-900">{value}</p>
      </div>
    </Card>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-gray-50 py-1.5 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value || '—'}</span>
    </div>
  );
}
