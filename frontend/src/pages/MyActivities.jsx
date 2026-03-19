import { Calendar, Clock, MapPin, Users as UsersIcon } from 'lucide-react';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { useAuth } from '../hooks/useAuth';
import { useUserActivities } from '../hooks/useUsers';

export default function MyActivities() {
  const { user } = useAuth();
  const { data: activities, isLoading } = useUserActivities(user?.id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Activities</h1>
        <p className="page-subtitle">Activities you have participated in</p>
      </div>

      {!activities || activities.length === 0 ? (
        <EmptyState
          title="No activities yet"
          description="You haven't participated in any activities yet"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {activities.map((act) => (
            <Card key={act.id || act._id}>
              <h3 className="mb-3 text-base font-semibold text-gray-900">
                {act.activityName}
              </h3>
              {act.description && (
                <p className="mb-3 text-sm text-gray-500 line-clamp-2">{act.description}</p>
              )}
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 flex-shrink-0" />
                  <span>{act.date || act.activityDate || '—'}</span>
                </div>
                {act.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span>{act.location}</span>
                  </div>
                )}
                {(act.hrs) && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 flex-shrink-0" />
                    <span>{act.hrs} hours</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <UsersIcon className="h-4 w-4 flex-shrink-0" />
                  <span>{act.volunteers?.length || 0} volunteers</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
