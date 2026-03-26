import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Bell, CheckCircle } from 'lucide-react';
import { BackButton } from '@/components/common/BackButton';
import { getEnabledNotifications, markNotificationAsRead } from '@/db/api';
import type { NotificationWithReadStatus } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';

export default function StudentNotifications() {
  const [notifications, setNotifications] = useState<NotificationWithReadStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();

  useEffect(() => {
    loadNotifications();
  }, [profile]);

  const loadNotifications = async () => {
    if (!profile) return;
    setLoading(true);
    const data = await getEnabledNotifications(profile.id);
    setNotifications(data);
    setLoading(false);
  };

  const handleMarkAsRead = async (notificationId: string) => {
    if (!profile) return;
    const success = await markNotificationAsRead(notificationId, profile.id);
    if (success) {
      setNotifications(
        notifications.map((n) =>
          n.id === notificationId ? { ...n, is_read: true } : n
        )
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 xl:p-6 max-w-4xl">
      <BackButton to="/student" label="Back to Dashboard" />

      <div className="mb-6">
        <h1 className="text-2xl xl:text-3xl font-bold flex items-center gap-2">
          <Bell className="h-6 w-6 xl:h-8 xl:w-8" />
          Notifications
        </h1>
        <p className="text-sm xl:text-base text-muted-foreground mt-1">
          Stay updated with important announcements
        </p>
      </div>

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Bell className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No notifications yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <Card
              key={notification.id}
              className={`cursor-pointer transition-all ${
                notification.is_read ? 'opacity-70' : 'border-primary'
              }`}
              onClick={() => !notification.is_read && handleMarkAsRead(notification.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CardTitle className="text-lg">{notification.title}</CardTitle>
                      {!notification.is_read && (
                        <Badge variant="default" className="text-xs">
                          New
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-xs">
                        {notification.type}
                      </Badge>
                      <span>•</span>
                      <span>{format(new Date(notification.created_at), 'MMM d, yyyy h:mm a')}</span>
                    </div>
                  </div>
                  {notification.is_read && (
                    <CheckCircle className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{notification.message}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
