import { type FormEvent, useState } from "react";
import type { LeadStatus } from "../../../types";

type Props = {
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: {
    name: string;
    company: string | null;
    phone: string | null;
    status: LeadStatus;
  }) => Promise<void>;
};

export function AddLeadModal({ isOpen, isSubmitting, onClose, onCreate }: Props) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Full name is required.");
      return;
    }
    setError(null);
    await onCreate({
      name: name.trim(),
      company: company.trim() || null,
      phone: phone.trim() || null,
      status: "New",
    });
    setName("");
    setCompany("");
    setPhone("");
  }

  return (
    <div className="modal-overlay" role="presentation">
      <div className="modal-card">
        <div className="modal-title-row">
          <h2>Add New Lead</h2>
          <button className="close-btn" onClick={onClose} type="button">
            x
          </button>
        </div>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label>
            Full Name *
            <input
              placeholder="e.g., John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label>
            Company (Optional)
            <input
              placeholder="e.g., Stark Industries"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </label>
          <label>
            Phone (Optional)
            <input
              placeholder="e.g., 555-0123"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          {error ? <p className="error-text">{error}</p> : null}
          <div className="modal-actions">
            <button type="button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
