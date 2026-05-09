import { formatDateTime, isOverdue, relativeTime } from "../../../lib/date";
import type { Lead } from "../../../types";

type Props = {
  lead: Lead;
  onClick: (leadId: number) => void;
};

export function LeadCard({ lead, onClick }: Props) {
  const overdue = isOverdue(lead.followUpAt);

  return (
    <button className="lead-card" onClick={() => onClick(lead.id)} type="button">
      <div className="lead-card-top">
        <div>
          <strong>{lead.name}</strong>
          {lead.company ? <span className="company-tag">({lead.company})</span> : null}
        </div>
        <span className={`status-badge status-${lead.status.toLowerCase().replace(" ", "-")}`}>
          {lead.status}
        </span>
      </div>

      <p className="last-note">
        <span>Last Note:</span> {lead.lastNote ?? "No discussions yet."}
      </p>
      <div className="lead-card-meta">
        <span>{relativeTime(lead.lastDiscussionAt ?? lead.createdAt)}</span>
        {lead.followUpAt ? (
          <span className={overdue ? "overdue-text" : ""}>
            Follow-up: {formatDateTime(lead.followUpAt)}
          </span>
        ) : null}
      </div>
    </button>
  );
}
