import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../api/client";
import { isOverdue } from "../../lib/date";
import { LEAD_STATUSES, type AuthUser, type Lead, type LeadDetailResponse, type LeadStatus } from "../../types";
import { AddLeadModal } from "./components/AddLeadModal";
import { LeadCard } from "./components/LeadCard";
import { LeadTimelineDialog } from "./components/LeadTimelineDialog";
import { useLeadsStore } from "./store/useLeadsStore";

type Props = {
  token: string;
  user: AuthUser | null;
  onLogout: () => void;
};

export function LeadDashboard({ token, user, onLogout }: Props) {
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "All">("All");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    leads,
    loadingLeads,
    loadingDetail,
    selectedLeadId,
    selectedLeadDetail,
    todaysFollowUps,
    loadLeads,
    loadLeadDetail,
    applyLeadDetail,
    closeLeadDetail,
    setLeads,
  } = useLeadsStore();

  useEffect(() => {
    loadLeads({ token, statusFilter, search }).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load leads.");
    });
  }, [token, statusFilter, search, loadLeads]);

  const pinnedIds = useMemo(() => new Set(todaysFollowUps.map((lead) => lead.id)), [todaysFollowUps]);
  const remainingLeads = useMemo(() => leads.filter((lead) => !pinnedIds.has(lead.id)), [leads, pinnedIds]);

  async function handleOpenLead(leadId: number) {
    setError(null);
    try {
      await loadLeadDetail(token, leadId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load lead.");
    }
  }

  async function handleCreateLead(payload: {
    name: string;
    company: string | null;
    phone: string | null;
    status: LeadStatus;
  }) {
    setSubmitting(true);
    setError(null);
    try {
      const response = await apiRequest<LeadDetailResponse>("/leads", {
        method: "POST",
        token,
        body: payload,
      });
      setLeads((prev) => [response.lead, ...prev]);
      setShowAddModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create lead.");
    } finally {
      setSubmitting(false);
    }
  }

  async function refreshLeadDetail(detail: LeadDetailResponse) {
    applyLeadDetail(detail);
    await loadLeads({ token, statusFilter, search });
  }

  async function handleUpdateStatus(status: LeadStatus) {
    if (!selectedLeadId) return;
    setSubmitting(true);
    setError(null);
    try {
      const updated = await apiRequest<LeadDetailResponse>(`/leads/${selectedLeadId}`, {
        method: "PATCH",
        token,
        body: { status },
      });
      await refreshLeadDetail(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateDiscussion(payload: { note: string; followUpAt: string | null }) {
    if (!selectedLeadId) return;
    setSubmitting(true);
    setError(null);
    try {
      const updated = await apiRequest<LeadDetailResponse>(`/leads/${selectedLeadId}/discussions`, {
        method: "POST",
        token,
        body: payload,
      });
      await refreshLeadDetail(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add discussion.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="dashboard-shell">
      <header className="dashboard-header">
        <h1>LeadFlow</h1>
        <div className="header-actions">
          <span className="user-chip">{user?.email}</span>
          <button onClick={() => setShowAddModal(true)} type="button">
            + Add New Lead
          </button>
          <button className="secondary-btn" onClick={onLogout} type="button">
            Logout
          </button>
        </div>
      </header>

      <div className="toolbar">
        <div className="filter-row">
          {(["All", ...LEAD_STATUSES] as const).map((status) => (
            <button
              key={status}
              type="button"
              className={statusFilter === status ? "filter-btn active" : "filter-btn"}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
        <input
          className="search-input"
          placeholder="Search lead by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error ? <p className="error-text">{error}</p> : null}
      {loadingLeads ? <p>Loading leads...</p> : null}

      <section>
        <h2>Today's Follow-ups</h2>
        <div className="lead-list">
          {todaysFollowUps.length === 0 ? (
            <p className="empty-line">No follow-ups scheduled for today.</p>
          ) : (
            todaysFollowUps.map((lead) => (
              <LeadCard key={lead.id} lead={lead} onClick={handleOpenLead} />
            ))
          )}
        </div>
      </section>

      <section>
        <h2>All Leads</h2>
        <div className="lead-list">
          {remainingLeads.map((lead: Lead) => (
            <div key={lead.id} className={isOverdue(lead.followUpAt) ? "overdue-wrapper" : ""}>
              <LeadCard lead={lead} onClick={handleOpenLead} />
            </div>
          ))}
          {remainingLeads.length === 0 ? <p className="empty-line">No leads found.</p> : null}
        </div>
      </section>

      <AddLeadModal
        isOpen={showAddModal}
        isSubmitting={submitting}
        onClose={() => setShowAddModal(false)}
        onCreate={handleCreateLead}
      />

      <LeadTimelineDialog
        detail={selectedLeadDetail}
        isLoading={loadingDetail}
        isSubmitting={submitting}
        onClose={closeLeadDetail}
        onUpdateStatus={handleUpdateStatus}
        onCreateDiscussion={handleCreateDiscussion}
      />
    </main>
  );
}
