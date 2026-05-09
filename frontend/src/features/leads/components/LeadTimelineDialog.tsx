import { formatDateTime, relativeTime } from "../../../lib/date";
import { LEAD_STATUSES, type LeadDetailResponse, type LeadStatus } from "../../../types";
import { NewDiscussionForm } from "./NewDiscussionForm";

type Props = {
  detail: LeadDetailResponse | null;
  isLoading: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onUpdateStatus: (status: LeadStatus) => Promise<void>;
  onCreateDiscussion: (payload: {
    note: string;
    followUpAt: string | null;
  }) => Promise<void>;
};

export function LeadTimelineDialog({
  detail,
  isLoading,
  isSubmitting,
  onClose,
  onUpdateStatus,
  onCreateDiscussion,
}: Props) {
  if (!detail && !isLoading) return null;

  return (
    <div className="modal-overlay" role="presentation">
      <div className="modal-card timeline-card">
        <div className="modal-title-row">
          <div>
            <h2>
              {detail?.lead.name}{" "}
              {detail?.lead.company ? (
                <span className="company-tag">({detail.lead.company})</span>
              ) : null}
            </h2>
            <p className="phone-line">{detail?.lead.phone ?? "No phone number provided"}</p>
          </div>
          <button className="close-btn" onClick={onClose} type="button">
            x
          </button>
        </div>

        {detail ? (
          <>
            <div className="status-row">
              <label>
                Status
                <select
                  value={detail.lead.status}
                  onChange={(e) => onUpdateStatus(e.target.value as LeadStatus)}
                >
                  {LEAD_STATUSES.map((status) => (
                    <option value={status} key={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="timeline-list">
              {detail.discussions.map((discussion) => (
                <article key={discussion.id} className="timeline-entry">
                  <div className="timeline-meta">
                    <span>{formatDateTime(discussion.createdAt)}</span>
                    <span>{relativeTime(discussion.createdAt)}</span>
                  </div>
                  <p>{discussion.note}</p>
                  {discussion.followUpAt ? (
                    <p className="follow-up-pill">
                      Follow-up by: {formatDateTime(discussion.followUpAt)}
                    </p>
                  ) : null}
                </article>
              ))}
              {detail.discussions.length === 0 ? (
                <p className="empty-line">No discussions yet. Add the first note below.</p>
              ) : null}
            </div>

            <NewDiscussionForm isSubmitting={isSubmitting} onSubmit={onCreateDiscussion} />
          </>
        ) : (
          <p>Loading lead details...</p>
        )}
      </div>
    </div>
  );
}
