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
    <div className="mt-3">
      <h4 className="h6">Observations</h4>

      {notes.length === 0 ? (
        <p className="small text-muted">Aucune observation.</p>
      ) : (
        <ul className="list-group mb-3">
          {notes.map((note, index) => (
            <li className="list-group-item" key={`${note.date}-${index}`}>
              <p className="mb-1">{note.text}</p>
              <small className="text-muted">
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
          <label className="form-label" htmlFor={`note-${interventionId}`}>
            Ajouter une observation
          </label>
          <textarea
            id={`note-${interventionId}`}
            className="form-control"
            rows={3}
            maxLength={1000}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <button
            type="submit"
            className="btn btn-sm btn-primary mt-2"
            disabled={saving}
          >
            {saving ? "Envoi…" : "Ajouter"}
          </button>
        </form>
      )}

      {message && <p className="small mt-2 mb-0" role="status">{message}</p>}
    </div>
  );
}