"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, XCircle, FileText, Search, User } from "lucide-react";
import api from "@/src/lib/axios";
import { useOrganizationQuery, useOrgJobsQuery } from "@/src/hooks/useOrganizationQueries";

type ApplicationStatus = "Pending" | "Accepted" | "Rejected" | "Interview";

interface JobApplication {
  id: number;
  jobId: number;
  userId: number;
  status: ApplicationStatus;
  appliedAt: string;
}

interface JobItem {
  id: number;
  title?: string | null;
}

interface UserItem {
  id: number;
  fullName?: string | null;
  email?: string | null;
}

interface UIAppItem extends JobApplication {
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
}

const unwrap = (payload: any) => (payload?.data !== undefined ? payload.data : payload);

const formatDate = (dateValue: string) => {
  if (!dateValue) return "-";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toISOString().slice(0, 10);
};

const parseError = (error: any) =>
  error?.response?.data?.description?.[0] ||
  error?.response?.data?.message ||
  error?.message ||
  "Хатогӣ рӯй дод";

export default function ReceivedApplicationsPage() {
  const [searchText, setSearchText] = useState("");
  const queryClient = useQueryClient();
  const { data: org } = useOrganizationQuery("mine");
  const { data: jobsRaw, isLoading: jobsLoading, isError: jobsError } = useOrgJobsQuery(org?.id);
  const jobs = (jobsRaw || []) as JobItem[];

  const applicationsQuery = useQuery({
    queryKey: ["org-applications", org?.id, jobs.map((j) => j.id).join(",")],
    queryFn: async () => {
      if (!jobs.length) return [] as UIAppItem[];

      const appResponses = await Promise.all(
        jobs.map((job) => api.get(`/JobApplication/by-job/${job.id}`)),
      );

      const allApps = appResponses.flatMap((response) => {
        const list = unwrap(response.data) || [];
        return Array.isArray(list) ? (list as JobApplication[]) : [];
      });

      const uniqueAppsMap = new Map<number, JobApplication>();
      allApps.forEach((app) => uniqueAppsMap.set(app.id, app));
      const uniqueApps = Array.from(uniqueAppsMap.values());

      const userIds = Array.from(new Set(uniqueApps.map((a) => a.userId)));
      const usersResponses = await Promise.all(
        userIds.map((id) => api.get(`/User/${id}`).catch(() => null)),
      );

      const usersMap = new Map<number, UserItem>();
      usersResponses.forEach((response) => {
        if (!response) return;
        const user = unwrap(response.data) as UserItem | null;
        if (user?.id) usersMap.set(user.id, user);
      });

      const jobsMap = new Map<number, JobItem>();
      jobs.forEach((job) => jobsMap.set(job.id, job));

      const uiList: UIAppItem[] = uniqueApps.map((app) => {
        const user = usersMap.get(app.userId);
        const job = jobsMap.get(app.jobId);
        return {
          ...app,
          candidateName: user?.fullName || `Корбар #${app.userId}`,
          candidateEmail: user?.email || "-",
          jobTitle: job?.title || `Вакансия #${app.jobId}`,
        };
      });

      return uiList.sort(
        (a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime(),
      );
    },
    enabled: !!org?.id && !jobsLoading,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      applicationId,
      status,
    }: {
      applicationId: number;
      status: ApplicationStatus;
    }) => {
      await api.patch(`/JobApplication/${applicationId}/status`, { status });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["org-applications"] });
    },
  });

  const applications = applicationsQuery.data || [];
  const filteredApplications = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter(
      (app) =>
        app.candidateName.toLowerCase().includes(q) ||
        app.jobTitle.toLowerCase().includes(q) ||
        app.candidateEmail.toLowerCase().includes(q),
    );
  }, [applications, searchText]);

  const acceptedCount = filteredApplications.filter((a) => a.status === "Accepted").length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Received applications</h1>
          <p className="text-gray-500 text-sm">Review and update candidate statuses for your open roles.</p>
        </div>
      </div>

      <Card className="shadow-sm border-gray-100">
        <CardHeader className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Ҷустуҷӯ аз рӯи ном, email ё вакансия..."
              className="pl-9 bg-white"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <div className="flex gap-2 text-sm text-gray-600 bg-white px-3 py-2 rounded-md border border-gray-200 shadow-sm">
            <span>Ҳама: {filteredApplications.length}</span>
            <span className="text-gray-300">|</span>
            <span className="text-emerald-600 font-medium">Қабул: {acceptedCount}</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {jobsError || applicationsQuery.isError ? (
            <div className="p-6 text-sm text-red-600">
              {jobsError ? "Хатогӣ дар гирифтани вакансияҳо." : parseError(applicationsQuery.error)}
            </div>
          ) : jobsLoading || applicationsQuery.isLoading ? (
            <div className="p-6 text-sm text-gray-500">Дар ҳоли боркунӣ...</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredApplications.length === 0 ? (
                <div className="p-8 text-sm text-gray-500 text-center">
                  Аризае пайдо нашуд.
                </div>
              ) : (
                filteredApplications.map((app) => (
                  <div key={app.id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">

                    <div className="flex gap-4 items-start sm:items-center">
                      <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <User className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{app.candidateName}</h3>
                        <div className="text-sm text-gray-500 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                          <span className="flex items-center gap-1 font-medium text-emerald-700">
                            <FileText className="h-3 w-3" />
                            {app.jobTitle}
                          </span>
                          <span>• Email: {app.candidateEmail}</span>
                          <span>• Сана: {formatDate(app.appliedAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto justify-end border-t border-gray-100 sm:border-0 pt-4 sm:pt-0 mt-4 sm:mt-0">
                      {app.status === "Pending" && (
                        <>
                          <Button
                            variant="outline"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200"
                            onClick={() =>
                              updateStatusMutation.mutate({
                                applicationId: app.id,
                                status: "Rejected",
                              })
                            }
                            disabled={updateStatusMutation.isPending}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Рад кардан
                          </Button>
                          <Button
                            className="bg-emerald-600 hover:bg-emerald-700"
                            onClick={() =>
                              updateStatusMutation.mutate({
                                applicationId: app.id,
                                status: "Accepted",
                              })
                            }
                            disabled={updateStatusMutation.isPending}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Қабул кардан
                          </Button>
                          <Button
                            variant="outline"
                            className="text-gray-600 hover:bg-gray-100 border-gray-300"
                            onClick={() =>
                              updateStatusMutation.mutate({
                                applicationId: app.id,
                                status: "Interview",
                              })
                            }
                            disabled={updateStatusMutation.isPending}
                          >
                            Дар мусоҳиба
                          </Button>
                        </>
                      )}
                      {app.status === "Interview" && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          Дар мусоҳиба
                        </span>
                      )}
                      {app.status === "Rejected" && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700">
                          <XCircle className="h-4 w-4 mr-1" /> Рад шудааст
                        </span>
                      )}
                      {app.status === "Accepted" && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="h-4 w-4 mr-1" /> Қабул шудааст
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
