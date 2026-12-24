'use client';

import {
  ArrowRight,
  Bell,
  Calendar,
  CheckCircle2,
  Briefcase,
  ShieldAlert,
  Info,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { ROUTES } from '@/app/routes';
import { fr } from '@/shared/i18n/fr';
import { notificationsApi } from '@/features/notifications/api/notificationsApi';
import { type Notification } from '@/api/contract';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';

const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  EVENT: 'Événement',
  OFFER: 'Offre',
  MODERATION: 'Modération',
  VALIDATION: 'Validation',
  SYSTEM: 'Système',
};

const NOTIFICATION_TYPE_ICONS: Record<string, typeof Bell> = {
  EVENT: Calendar,
  OFFER: Briefcase,
  MODERATION: ShieldAlert,
  VALIDATION: CheckCircle2,
  SYSTEM: Info,
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const [notifs, countRes] = await Promise.all([
        notificationsApi.list(),
        notificationsApi.unreadCount(),
      ]);
      setNotifications(notifs);
      setUnreadCount(countRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const run = async () => {
      await loadNotifications();
    };
    void run();
  }, [loadNotifications]);

  const markAsRead = async (id: string) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n,
        ),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true, readAt: new Date().toISOString() })),
      );
      setUnreadCount(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await notificationsApi.delete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl py-8 px-4">
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3 animate-pulse">
            <Bell className="h-8 w-8 text-brand-orange" aria-hidden="true" />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Chargement des notifications…
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        title={fr.states.errorTitle}
        description={error}
        action={
          <Button
            onClick={() => {
              window.location.reload();
            }}
          >
            Réessayer
          </Button>
        }
      />
    );
  }

  const unreadNotifications = notifications.filter((n) => !n.isRead);
  const readNotifications = notifications.filter((n) => n.isRead);

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Badge tone="neutral">Notifications</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy dark:text-white sm:text-4xl">
            Mes notifications
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Retrouvez ici toutes vos alertes et mises à jour FasoHoops.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void markAllAsRead();
            }}
          >
            Tout marquer comme lu ({unreadCount})
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title="Aucune notification"
          description="Vous n'avez aucune notification pour le moment. Revenez plus tard."
          action={
            <Link href={ROUTES.dashboard}>
              <Button>Retour au tableau de bord</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {unreadNotifications.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                Non lues ({unreadNotifications.length})
              </h2>
              <div className="space-y-2">
                {unreadNotifications.map((n) => (
                  <NotificationCard
                    key={n.id}
                    notification={n}
                    onMarkAsRead={markAsRead}
                    onDelete={deleteNotification}
                  />
                ))}
              </div>
            </div>
          )}

          {readNotifications.length > 0 && (
            <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
              <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                Archivées ({readNotifications.length})
              </h2>
              <div className="space-y-2">
                {readNotifications.map((n) => (
                  <NotificationCard
                    key={n.id}
                    notification={n}
                    onMarkAsRead={markAsRead}
                    onDelete={deleteNotification}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function NotificationCard({
  notification,
  onMarkAsRead,
  onDelete,
}: {
  notification: Notification;
  onMarkAsRead: (id: string) => void | Promise<void>;
  onDelete: (id: string) => void | Promise<void>;
}) {
  const Icon = NOTIFICATION_TYPE_ICONS[notification.type] || Bell;
  const createdAt = new Date(notification.createdAt).toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Card
      interactive
      className={cn(
        'flex flex-col justify-between gap-3 p-4',
        !notification.isRead
          ? 'bg-blue-50 border border-blue-100 dark:bg-blue-900/20 dark:border-blue-900/30'
          : 'border-slate-200 dark:border-slate-700',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 p-2 rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {NOTIFICATION_TYPE_LABELS[notification.type]}
            </span>
            <h3 className="text-sm font-semibold text-brand-navy dark:text-white leading-tight">
              {notification.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {notification.message}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 dark:text-slate-500">{createdAt}</span>
          {!notification.isRead && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void onMarkAsRead(notification.id);
              }}
              className="h-7 px-2"
            >
              Marquer lu
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              void onDelete(notification.id);
            }}
            className="h-7 p-1.5 text-slate-400 hover:text-red-500"
            aria-label="Supprimer la notification"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {notification.link && (
        <div className="mt-3 flex items-center gap-2">
          <Link
            href={notification.link}
            className="text-xs font-medium text-brand-orange hover:underline dark:text-brand-gold"
          >
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
            Voir
          </Link>
        </div>
      )}
    </Card>
  );
}
