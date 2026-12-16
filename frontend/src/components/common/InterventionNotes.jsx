import { useState } from "react";
import { addInterventionNote } from "../../services/intervention.service";

export default function InterventionNotes({
  interventionId,
  initialNotes = [],
  canAdd = false,
}) {
  const [notes, setNotes] = useState(initialNotes);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const cleanText = text.trim();

    if (!cleanText || cleanText.length > 1000) {
      setMessage("La note doit contenir entre 1 et 1 000 caractères.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const response = await addInterventionNote(interventionId, cleanText);
      setNotes(response.data.notes || []);
      setText("");
      setMessage("Observation ajoutée.");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Impossible d’ajouter l’observation.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-5 border-t border-slate-100 pt-4">
      <h4 className="text-sm font-bold text-ink-950">Observations</h4>

      {notes.length === 0 ? (
        <p className="mt-2 text-xs text-slate-500">Aucune observation.</p>
      ) : (
        <ul className="ui-list mt-3">
          {notes.map((note, index) => (
            <li className="ui-list-item" key={`${note.date}-${index}`}>
              <p className="mb-1 text-sm text-slate-700">{note.text}</p>
              <small className="text-xs text-slate-400">
                {note.auteur?.nom || note.auteur?.email || "Utilisateur"}
                {" · "}
                {note.date ? new Date(note.date).toLocaleString() : ""}
              </small>
            </li>
          ))}
        </ul>
      )}

      {canAdd && (
        <form onSubmit={handleSubmit}>
          <label className="ui-label mt-4" htmlFor={`note-${interventionId}`}>
            Ajouter une observation
          </label>
          <textarea
            id={`note-${interventionId}`}
            className="ui-input min-h-24 resize-y"
            rows={3}
            maxLength={1000}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <button
            type="submit"
            className="ui-button ui-button-primary mt-3 min-h-10 px-3.5 py-2 text-xs"
            disabled={saving}
          >
            {saving ? "Envoi…" : "Ajouter"}
          </button>
        </form>
      )}

      {message && <p className="mt-2 text-xs font-medium text-brand-700" role="status">{message}</p>}
    </div>
  );
}
