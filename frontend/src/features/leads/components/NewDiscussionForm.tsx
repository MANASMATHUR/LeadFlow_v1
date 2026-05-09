import { type FormEvent, useState } from "react";

type Props = {
  isSubmitting: boolean;
  onSubmit: (payload: { note: string; followUpAt: string | null }) => Promise<void>;
};

export function NewDiscussionForm({ isSubmitting, onSubmit }: Props) {
  const [note, setNote] = useState("");
  const [setFollowUp, setSetFollowUp] = useState(false);
  const [followUpAt, setFollowUpAt] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!note.trim()) {
      setError("Discussion note is required.");
      return;
    }
    setError(null);
    await onSubmit({
      note: note.trim(),
      followUpAt: setFollowUp && followUpAt ? new Date(followUpAt).toISOString() : null,
    });
    setNote("");
    setSetFollowUp(false);
    setFollowUpAt("");
  }

  return (
    <form className="discussion-form" onSubmit={handleSubmit}>
      <textarea
        placeholder="Log a new discussion..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <label className="follow-up-toggle">
        <input
          type="checkbox"
          checked={setFollowUp}
          onChange={(e) => setSetFollowUp(e.target.checked)}
        />
        Set Follow-up
      </label>
      {setFollowUp ? (
        <input
          type="datetime-local"
          value={followUpAt}
          onChange={(e) => setFollowUpAt(e.target.value)}
        />
      ) : null}
      {error ? <p className="error-text">{error}</p> : null}
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save Note"}
      </button>
    </form>
  );
}
