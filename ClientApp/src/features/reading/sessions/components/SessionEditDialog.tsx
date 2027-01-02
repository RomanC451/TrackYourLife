import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import ButtonWithLoading from "@/components/ui/button-with-loading";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ReadingSessionDto, ReadingSessionNoteDto } from "@/services/openapi";

import {
  useAddReadingSessionNoteMutation,
  useDeleteReadingSessionNoteMutation,
  useUpdateReadingSessionMutation,
  useUpdateReadingSessionNoteMutation,
} from "../../ongoing-session/mutations/readingSessionMutations";
import {
  formatChapterTitle,
  parseChapterTitle,
} from "../../notes/bookNotesUtils";
import { readingSessionsQueryOptions } from "../../queries/readingQueries";
import {
  readingInputClass,
  readingLabelClass,
  readingPrimaryButtonClass,
  readingSmallGhostButtonClass,
} from "../../ui/readingUi";

type SessionEditDialogProps = {
  session: ReadingSessionDto;
  onClose: () => void;
};

type EditableSessionNote = {
  key: string;
  noteId: string | null;
  chapterNumber: string;
  chapterTitle: string;
  content: string;
  deleted: boolean;
};

function mapNoteToEditable(note: ReadingSessionNoteDto): EditableSessionNote {
  const parsed = parseChapterTitle(note.chapterTitle);

  return {
    key: note.id,
    noteId: note.id,
    chapterNumber: parsed.chapterNumber,
    chapterTitle: parsed.title,
    content: note.content,
    deleted: false,
  };
}

function isNoteComplete(note: EditableSessionNote) {
  return (
    note.content.trim().length > 0 &&
    (note.chapterNumber.trim().length > 0 || note.chapterTitle.trim().length > 0)
  );
}

function isNewNoteComplete(note: EditableSessionNote) {
  return (
    note.chapterNumber.trim().length > 0 &&
    note.chapterTitle.trim().length > 0 &&
    note.content.trim().length > 0
  );
}

function getChapterTitleForSave(note: EditableSessionNote) {
  const chapterNumber = note.chapterNumber.trim();
  const chapterTitle = note.chapterTitle.trim();

  if (chapterNumber && chapterTitle) {
    return formatChapterTitle(chapterNumber, chapterTitle);
  }

  if (chapterNumber) {
    return chapterTitle
      ? formatChapterTitle(chapterNumber, chapterTitle)
      : `Chapter ${chapterNumber}`;
  }

  return chapterTitle;
}

function isEmptyDraft(note: EditableSessionNote) {
  return (
    note.noteId === null &&
    note.chapterNumber.trim().length === 0 &&
    note.chapterTitle.trim().length === 0 &&
    note.content.trim().length === 0
  );
}

type SessionNoteFormProps = {
  note: EditableSessionNote;
  onChange: (
    patch: Partial<
      Pick<EditableSessionNote, "chapterNumber" | "chapterTitle" | "content">
    >,
  ) => void;
  onCancel: () => void;
  onDelete?: () => void;
  title: string;
};

function SessionNoteForm({
  note,
  onChange,
  onCancel,
  onDelete,
  title,
}: SessionNoteFormProps) {
  return (
    <fieldset className="rounded-lg border border-border bg-background/40 p-4">
      <legend className="micro-label px-1">{title}</legend>
      <div className="grid gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
        <div>
          <label htmlFor={`chapter-number-${note.key}`} className={readingLabelClass}>
            Chapter number
          </label>
          <input
            id={`chapter-number-${note.key}`}
            inputMode="numeric"
            value={note.chapterNumber}
            onChange={(e) => onChange({ chapterNumber: e.target.value })}
            placeholder="5"
            className={`${readingInputClass} tabular`}
          />
        </div>
        <div>
          <label htmlFor={`chapter-title-${note.key}`} className={readingLabelClass}>
            Chapter title
          </label>
          <input
            id={`chapter-title-${note.key}`}
            value={note.chapterTitle}
            onChange={(e) => onChange({ chapterTitle: e.target.value })}
            placeholder="e.g. Flux și concentrare"
            className={readingInputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`note-content-${note.key}`} className={readingLabelClass}>
            Note
          </label>
          <textarea
            id={`note-content-${note.key}`}
            value={note.content}
            onChange={(e) => onChange({ content: e.target.value })}
            rows={3}
            className={`${readingInputClass} resize-y`}
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={onCancel} className={readingSmallGhostButtonClass}>
          Cancel
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label="Remove note"
            className="rounded-sm text-xs font-medium text-muted-foreground underline-offset-4 hover:text-destructive hover:underline"
          >
            Remove note
          </button>
        )}
      </div>
    </fieldset>
  );
}

function SessionEditDialog({ session, onClose }: SessionEditDialogProps) {
  const updateMutation = useUpdateReadingSessionMutation();
  const addNoteMutation = useAddReadingSessionNoteMutation();
  const updateNoteMutation = useUpdateReadingSessionNoteMutation();
  const deleteNoteMutation = useDeleteReadingSessionNoteMutation();

  const { data, isLoading: notesLoading } = useQuery(
    readingSessionsQueryOptions.sessionNotes(session.id),
  );
  const sessionNotes = Array.isArray(data) ? data : [];

  const [endPage, setEndPage] = useState(String(session.endPage ?? ""));
  const [sessionDate, setSessionDate] = useState(session.sessionDate ?? "");
  const [durationMinutes, setDurationMinutes] = useState(
    session.durationSeconds
      ? String(Math.round(session.durationSeconds / 60))
      : "",
  );
  const [editableNotes, setEditableNotes] = useState<EditableSessionNote[]>([]);
  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [isAddingNote, setIsAddingNote] = useState(false);

  const originalNotes = useMemo(
    () => sessionNotes.map(mapNoteToEditable),
    [sessionNotes],
  );

  useEffect(() => {
    setEndPage(String(session.endPage ?? ""));
    setSessionDate(session.sessionDate ?? "");
    setDurationMinutes(
      session.durationSeconds
        ? String(Math.round(session.durationSeconds / 60))
        : "",
    );
  }, [session]);

  useEffect(() => {
    setEditableNotes(sessionNotes.map(mapNoteToEditable));
    setEditingNoteKey(null);
    setIsAddingNote(false);
  }, [sessionNotes]);

  const visibleNotes = editableNotes.filter((note) => !note.deleted);
  const editingNote = visibleNotes.find((note) => note.key === editingNoteKey);
  const addingNote = visibleNotes.find((note) => note.noteId === null);
  const listNotes = visibleNotes.filter(
    (note) => note.key !== editingNoteKey && note.noteId !== null,
  );

  const isSaving =
    updateMutation.isPending ||
    addNoteMutation.isPending ||
    updateNoteMutation.isPending ||
    deleteNoteMutation.isPending;

  const updateNote = (
    key: string,
    patch: Partial<
      Pick<EditableSessionNote, "chapterNumber" | "chapterTitle" | "content">
    >,
  ) => {
    setEditableNotes((notes) =>
      notes.map((note) => (note.key === key ? { ...note, ...patch } : note)),
    );
  };

  const startAddNote = () => {
    setEditingNoteKey(null);
    setIsAddingNote(true);

    setEditableNotes((notes) => {
      const draft = notes.find((note) => note.noteId === null && !note.deleted);
      if (draft) {
        return notes;
      }

      return [
        ...notes,
        {
          key: uuidv4(),
          noteId: null,
          chapterNumber: "",
          chapterTitle: "",
          content: "",
          deleted: false,
        },
      ];
    });
  };

  const cancelAddNote = () => {
    setIsAddingNote(false);
    setEditableNotes((notes) =>
      notes.filter((note) => note.noteId !== null || note.deleted),
    );
  };

  const removeNote = (key: string) => {
    setEditableNotes((notes) =>
      notes
        .map((note) =>
          note.key === key
            ? note.noteId
              ? { ...note, deleted: true }
              : null
            : note,
        )
        .filter((note): note is EditableSessionNote => note !== null),
    );

    if (editingNoteKey === key) {
      setEditingNoteKey(null);
    }

    if (addingNote?.key === key) {
      setIsAddingNote(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedEnd = Number.parseInt(endPage, 10);
    if (!Number.isFinite(parsedEnd)) {
      toast.error("Enter a valid end page.");
      return;
    }

    const notesToSave = editableNotes.filter(
      (note) => !note.deleted && !isEmptyDraft(note),
    );

    if (
      notesToSave.some((note) =>
        note.noteId === null ? !isNewNoteComplete(note) : !isNoteComplete(note),
      )
    ) {
      toast.error("Complete all note fields or remove unfinished notes.");
      return;
    }

    const durationSeconds = durationMinutes
      ? Number.parseInt(durationMinutes, 10) * 60
      : undefined;

    await updateMutation.mutateAsync({
      id: session.id,
      body: {
        endPage: parsedEnd,
        sessionDate,
        durationSeconds:
          durationSeconds && Number.isFinite(durationSeconds)
            ? durationSeconds
            : undefined,
      },
    });

    const originalById = new Map(
      originalNotes
        .filter((note) => note.noteId)
        .map((note) => [note.noteId!, note]),
    );

    for (const note of editableNotes) {
      if (note.deleted && note.noteId) {
        await deleteNoteMutation.mutateAsync({
          sessionId: session.id,
          noteId: note.noteId,
        });
        continue;
      }

      if (note.deleted || isEmptyDraft(note)) {
        continue;
      }

      const chapterTitle = getChapterTitleForSave(note);
      const content = note.content.trim();

      if (!note.noteId) {
        await addNoteMutation.mutateAsync({
          sessionId: session.id,
          bookId: session.bookId,
          chapterTitle,
          content,
        });
        continue;
      }

      const original = originalById.get(note.noteId);
      const hasChanged =
        !original ||
        original.chapterNumber !== note.chapterNumber ||
        original.chapterTitle !== note.chapterTitle ||
        original.content !== note.content;

      if (hasChanged) {
        await updateNoteMutation.mutateAsync({
          sessionId: session.id,
          noteId: note.noteId,
          chapterTitle,
          content,
        });
      }
    }

    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-semibold tracking-tight">
            Edit session — {session.bookTitle}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Edit session details and chapter notes.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="sessionDate" className={readingLabelClass}>
                Session date
              </label>
              <input
                id="sessionDate"
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                required
                className={readingInputClass}
              />
            </div>
            <div>
              <label htmlFor="endPage" className={readingLabelClass}>
                End page
              </label>
              <input
                id="endPage"
                type="number"
                inputMode="numeric"
                min={session.startPage}
                value={endPage}
                onChange={(e) => setEndPage(e.target.value)}
                required
                className={`${readingInputClass} tabular`}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Started at page {session.startPage}
              </p>
            </div>
            <div>
              <label htmlFor="duration" className={readingLabelClass}>
                Duration (minutes)
              </label>
              <input
                id="duration"
                type="number"
                inputMode="numeric"
                min={0}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                placeholder="Optional"
                className={`${readingInputClass} tabular`}
              />
            </div>
          </div>

          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="micro-label min-w-0">Notes for {session.bookTitle}</h3>
              {!isAddingNote && (
                <button
                  type="button"
                  className={`${readingSmallGhostButtonClass} shrink-0`}
                  onClick={startAddNote}
                >
                  Add note
                </button>
              )}
            </div>

            {notesLoading ? (
              <p className="text-sm text-muted-foreground">Loading notes...</p>
            ) : listNotes.length === 0 && !editingNote && !isAddingNote ? (
              <p className="text-sm text-muted-foreground">
                No notes for this session yet.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {listNotes.map((note) => (
                  <li
                    key={note.key}
                    className="rounded-lg border border-border bg-background/40 p-4"
                  >
                    <p className="micro-label">{getChapterTitleForSave(note)}</p>
                    <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                      {note.content}
                    </p>
                    <div className="mt-3 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingNote(false);
                          setEditingNoteKey(note.key);
                        }}
                        className="rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => removeNote(note.key)}
                        aria-label="Remove note"
                        className="rounded-sm text-xs font-medium text-muted-foreground underline-offset-4 hover:text-destructive hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {editingNote && (
              <SessionNoteForm
                note={editingNote}
                title="Edit note"
                onChange={(patch) => updateNote(editingNote.key, patch)}
                onCancel={() => setEditingNoteKey(null)}
                onDelete={() => removeNote(editingNote.key)}
              />
            )}

            {isAddingNote && addingNote && (
              <SessionNoteForm
                note={addingNote}
                title="New note"
                onChange={(patch) => updateNote(addingNote.key, patch)}
                onCancel={cancelAddNote}
                onDelete={() => removeNote(addingNote.key)}
              />
            )}

          </section>

          <div className="flex justify-end">
            <ButtonWithLoading
              type="submit"
              isLoading={isSaving}
              className={readingPrimaryButtonClass}
            >
              Save changes
            </ButtonWithLoading>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default SessionEditDialog;
