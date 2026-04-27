"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import api from "@/src/lib/axios";
import { useAuthStore } from "@/src/store/useAuthStore";
import { parseApiError } from "@/src/lib/api-helpers";

interface NotificationItem {
  id: number;
  userId: number;
  type?: string;
  title?: string | null;
  message?: string | null;
  relatedId?: number | null;
  isRead: boolean;
  createdAt: string;
}

const PAGE_SIZE = 20;

const formatRelativeTime = (dateValue: string) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "-";
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "Ҳозир";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} дақ пеш`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} соат пеш`;
  const days = Math.floor(hours / 24);
  return `${days} рӯз пеш`;
};

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  const [page, setPage] = useState(1);

  const notificationsQuery = useQuery({
    queryKey: ["notifications", userId, page],
    queryFn: async () => {
      if (!userId) {
        return {
          items: [] as NotificationItem[],
          page: 1,
          pageSize: PAGE_SIZE,
          totalCount: 0,
          totalPages: 0,
          hasNext: false,
          hasPrevious: false,
        };
      }
      const { data } = await api.get("/Notification/paged", {
        params: { userId, PageNumber: page, PageSize: PAGE_SIZE },
      });
      return data;
    },
    enabled: !!userId,
  });

  const markReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      await api.patch(`/Notification/${notificationId}/read`);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      await Promise.all(ids.map((id) => api.patch(`/Notification/${id}/read`)));
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const paged = notificationsQuery.data;
  const notifications = (paged?.items || []) as NotificationItem[];
  const unreadIds = useMemo(
    () => notifications.filter((n) => !n.isRead).map((n) => n.id),
    [notifications],
  );

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-gray-800">Notifications</h2>
        <Button
          variant="outline"
          disabled={markAllReadMutation.isPending || unreadIds.length === 0}
          onClick={() => markAllReadMutation.mutate(unreadIds)}
        >
          Mark all as read
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {!userId ? (
          <div className="p-6 text-sm text-gray-500">Барои дидани огоҳиҳо аввал ворид шавед.</div>
        ) : notificationsQuery.isLoading ? (
          <div className="p-6 text-sm text-gray-500">Дар ҳоли боркунӣ...</div>
        ) : notificationsQuery.isError ? (
          <div className="p-6 text-sm text-red-600">{parseApiError(notificationsQuery.error, "Failed to load notifications")}</div>
        ) : notifications.length === 0 ? (
          <div className="p-6 text-sm text-gray-500">Ҳоло огоҳӣ нест.</div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className="flex gap-4 p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
              onClick={() => {
                if (!notif.isRead) markReadMutation.mutate(notif.id);
              }}
            >
              <div className="w-12 h-12 rounded-full bg-blue-100 shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-gray-800">
                  <span className="font-semibold text-gray-900">{notif.title || "Огоҳӣ"}</span>{" "}
                  {notif.message || ""}
                </p>
                <p className="text-xs text-gray-500 mt-1">{formatRelativeTime(notif.createdAt)}</p>
              </div>
              {!notif.isRead && <div className="w-2 h-2 rounded-full bg-emerald-500 self-center" />}
            </div>
          ))
        )}
      </div>

      <Card>
        <CardContent className="py-3 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={!paged?.hasPrevious || notificationsQuery.isLoading}
          >
            Қаблӣ
          </Button>
          <p className="text-sm text-gray-600">
            Саҳифа {paged?.page || 1} аз {paged?.totalPages || 1}
          </p>
          <Button
            variant="outline"
            onClick={() => setPage((prev) => prev + 1)}
            disabled={!paged?.hasNext || notificationsQuery.isLoading}
          >
            Баъдӣ
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
