import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Pin,
  Plus,
  Square,
  Trash2,
  UtensilsCrossed
} from 'lucide-react';
import { useDemoStore } from '../state/DemoStoreContext';
import { NOTE_TYPE_LABELS, NoteType } from '../types/models';

interface NotesScreenProps {
  onOpenRecipe: (recipeId: string) => void;
}

const NOTE_TYPES: NoteType[] = ['TWEAK', 'FAMILY_PREF', 'PREP_CHECKLIST', 'REMINDER'];

export const NotesScreen: React.FC<NotesScreenProps> = ({ onOpenRecipe }) => {
  const {
    recipes,
    recipesById,
    state,
    saveNote,
    toggleNotePin,
    toggleNoteChecklistItem,
    deleteNote
  } = useDemoStore();

  const [typeFilter, setTypeFilter] = useState<NoteType | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [noteType, setNoteType] = useState<NoteType>('TWEAK');
  const [recipeId, setRecipeId] = useState<string>('');
  const [checklistText, setChecklistText] = useState('');
  const [isPinned, setIsPinned] = useState(false);

  const visibleNotes = useMemo(() => {
    const filtered = typeFilter
      ? state.notes.filter((n) => n.noteType === typeFilter)
      : state.notes;
    return [...filtered].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return b.updatedAtEpochMs - a.updatedAtEpochMs;
    });
  }, [state.notes, typeFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    saveNote({
      recipeId: recipeId || null,
      title: title.trim() || 'Kusina Note',
      body: body.trim(),
      noteType,
      checklistLines: checklistText.split('\n'),
      isPinned
    });
    setTitle('');
    setBody('');
    setRecipeId('');
    setChecklistText('');
    setIsPinned(false);
    setShowCreate(false);
  };

  return (
    <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div className="screen-scroll">
        <div className="screen-inner" style={{ paddingBottom: 88 }}>
          <h1 className="serif-title">Kusina &amp; Recipe Notes</h1>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            Family taste tweaks, prep checklists, and pinned reminders
          </p>

          <div className="chip-row" style={{ marginBottom: 14 }}>
            {NOTE_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                className={`chip ${typeFilter === t ? 'chip--selected' : ''}`}
                onClick={() => setTypeFilter((prev) => (prev === t ? null : t))}
              >
                {NOTE_TYPE_LABELS[t]}
              </button>
            ))}
          </div>

          {visibleNotes.length === 0 ? (
            <div className="lp-card" style={{ padding: 20 }}>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>
                No kitchen notes yet
              </div>
              <p className="muted-text">
                Link notes directly to dishes — like &quot;Use less patis for Tatay&quot; or a
                Sunday prep checklist.
              </p>
            </div>
          ) : (
            <div className="stagger-grid">
              {visibleNotes.map((note) => {
                const linkedRecipe = note.recipeId ? recipesById.get(note.recipeId) : null;
                return (
                  <article key={note.id} className="lp-card">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: 8,
                        marginBottom: 6
                      }}
                    >
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '3px 9px',
                          borderRadius: 999,
                          background: note.isPinned
                            ? 'var(--lp-primary-container)'
                            : 'var(--lp-surface-high)',
                          color: note.isPinned
                            ? 'var(--lp-on-primary-container)'
                            : 'var(--lp-on-surface-variant)'
                        }}
                      >
                        {NOTE_TYPE_LABELS[note.noteType]}
                      </span>
                      <div style={{ display: 'flex', gap: 2 }}>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{
                            width: 32,
                            height: 32,
                            color: note.isPinned ? 'var(--lp-primary)' : 'var(--lp-on-surface-variant)'
                          }}
                          aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
                          onClick={() => toggleNotePin(note.id)}
                        >
                          <Pin size={16} fill={note.isPinned ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 32, height: 32 }}
                          aria-label="Delete note"
                          onClick={() => deleteNote(note.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <h2 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 700 }}>{note.title}</h2>
                    {note.body && (
                      <p style={{ margin: '0 0 10px', fontSize: 14, lineHeight: 1.45, color: 'var(--lp-on-surface-variant)' }}>
                        {note.body}
                      </p>
                    )}

                    {note.checklist.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                        {note.checklist.map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              border: 'none',
                              background: 'transparent',
                              padding: '2px 0',
                              textAlign: 'left',
                              fontSize: 13.5,
                              opacity: item.isChecked ? 0.55 : 1,
                              textDecoration: item.isChecked ? 'line-through' : 'none'
                            }}
                            onClick={() => toggleNoteChecklistItem(note.id, idx)}
                          >
                            {item.isChecked ? (
                              <CheckSquare size={16} color="var(--lp-secondary)" />
                            ) : (
                              <Square size={16} color="var(--lp-outline)" />
                            )}
                            <span>{item.text}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {linkedRecipe && (
                      <button
                        type="button"
                        className="chip"
                        style={{ fontSize: 12, padding: '5px 10px' }}
                        onClick={() => onOpenRecipe(linkedRecipe.id)}
                      >
                        <UtensilsCrossed size={13} color="var(--lp-primary)" />
                        {linkedRecipe.title}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        className="fab"
        aria-label="New Kusina Note"
        onClick={() => setShowCreate(true)}
      >
        <Plus size={24} />
      </button>

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <form className="modal-sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
            <h3 className="serif-title" style={{ fontSize: 20, marginBottom: 12 }}>
              New Kusina Note
            </h3>
            <div className="chip-row" style={{ marginBottom: 12 }}>
              {NOTE_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip ${noteType === t ? 'chip--selected' : ''}`}
                  onClick={() => setNoteType(t)}
                >
                  {NOTE_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
            <div className="form-field">
              <label htmlFor="note-title">Title</label>
              <input
                id="note-title"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sunday Sinigang Prep"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="note-recipe">Link to Recipe (optional)</label>
              <select
                id="note-recipe"
                className="form-input"
                value={recipeId}
                onChange={(e) => setRecipeId(e.target.value)}
              >
                <option value="">General kitchen note</option>
                {recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="note-body">Note</label>
              <textarea
                id="note-body"
                className="form-input"
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Flavor tweaks, substitutions, or reminders..."
              />
            </div>
            <div className="form-field">
              <label htmlFor="note-check">Checklist Items (one per line, optional)</label>
              <textarea
                id="note-check"
                className="form-input"
                rows={3}
                value={checklistText}
                onChange={(e) => setChecklistText(e.target.value)}
                placeholder={'Thaw pork belly\nWash kangkong'}
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, marginBottom: 14 }}>
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
              />
              Pin this note to the top
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn--ghost" onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Save Note
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
