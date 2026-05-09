import { useCallback, useMemo, useState } from "react";
import { apiRequest } from "../../../api/client";
import { isOverdue, isToday } from "../../../lib/date";
import type { Lead, LeadDetailResponse, LeadStatus } from "../../../types";

type LoadParams = {
  token: string;
  statusFilter: LeadStatus | "All";
  search: string;
};

export function useLeadsStore() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [selectedLeadDetail, setSelectedLeadDetail] = useState<LeadDetailResponse | null>(
    null,
  );
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadLeads = useCallback(async ({ token, statusFilter, search }: LoadParams) => {
    setLoadingLeads(true);
    const query = new URLSearchParams();
    if (statusFilter !== "All") query.set("status", statusFilter);
    if (search.trim()) query.set("search", search.trim());
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const response = await apiRequest<{ leads: Lead[] }>(`/leads${suffix}`, { token });
    setLeads(response.leads);
    setLoadingLeads(false);
  }, []);

  const loadLeadDetail = useCallback(async (token: string, leadId: number) => {
    setLoadingDetail(true);
    const detail = await apiRequest<LeadDetailResponse>(`/leads/${leadId}`, { token });
    setSelectedLeadId(leadId);
    setSelectedLeadDetail(detail);
    setLoadingDetail(false);
  }, []);

  const applyLeadDetail = useCallback((detail: LeadDetailResponse) => {
    setSelectedLeadDetail(detail);
    setLeads((prev) => prev.map((lead) => (lead.id === detail.lead.id ? detail.lead : lead)));
  }, []);

  const closeLeadDetail = useCallback(() => {
    setSelectedLeadId(null);
    setSelectedLeadDetail(null);
  }, []);

  const todaysFollowUps = useMemo(
    () => leads.filter((lead) => isToday(lead.followUpAt)),
    [leads],
  );

  const overdueLeads = useMemo(
    () => leads.filter((lead) => isOverdue(lead.followUpAt)),
    [leads],
  );

  return {
    leads,
    loadingLeads,
    loadingDetail,
    selectedLeadId,
    selectedLeadDetail,
    todaysFollowUps,
    overdueLeads,
    loadLeads,
    loadLeadDetail,
    applyLeadDetail,
    closeLeadDetail,
    setLeads,
  };
}
