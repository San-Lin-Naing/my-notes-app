
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

import {
  BookOpen,
  FileText,
  Plus,
  Search,
  Settings,
  LayoutDashboard,
  Clock3,
  MoreHorizontal,
  X,
  Sparkles,
  StickyNote,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

// Note card colors
const noteColors = [
  "bg-violet-50",
  "bg-amber-50",
  "bg-emerald-50",
  "bg-sky-50",
  "bg-rose-50",
  "bg-indigo-50",
];

// Date Format
function formatDate(date) {
  if (!date) return "No date";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Note Card Component
function NoteCard({ note, index }) {
  const cardColor = noteColors[index % noteColors.length];

  return (
    <article
      className={`${cardColor} group relative flex min-h-[230px] flex-col rounded-2xl border border-black/[0.04] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60`}
    >
      <div className="mb-5 flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 text-slate-700 shadow-sm">
          <FileText size={19} />
        </div>

        <button
          type="button"
          aria-label="More note options"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-white hover:text-slate-900"
        >
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="flex-1">
        <h3 className="mb-2 line-clamp-2 text-lg font-bold leading-snug text-slate-800">
          {note.title}
        </h3>

        <p className="line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">
          {note.content || "No content yet."}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-900/[0.06] pt-4">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Clock3 size={14} />
          {formatDate(note.updated_at || note.created_at)}
        </div>

        <ArrowUpRight
          size={17}
          className="text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-800"
        />
      </div>
    </article>
  );
}

// Create Note Modal Component
function CreateNoteModal({ onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Save Note to Supabase
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    const cleanTitle = title.trim();
    const cleanContent = content.trim();

    // Validate title
    if (!cleanTitle) {
      setError("Please enter a note title.");
      return;
    }

    try {
      setSaving(true);

      const { data, error } = await supabase
        .from("notes")
        .insert({
          title: cleanTitle,
          content: cleanContent,
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Send new note to Home component
      onCreated(data);

    } catch (error) {
      console.error("Create note error:", error);
      setError(error.message || "Failed to create note.");

    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
              <StickyNote size={21} />
            </div>

            <h2 className="text-2xl font-bold text-slate-900">
              Create a note
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Capture your thoughts and ideas.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={21} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Title */}
          <div>
            <label
              htmlFor="note-title"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Note title
            </label>

            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Give your note a title..."
              maxLength={150}
              required
              disabled={saving}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:opacity-60"
            />
          </div>

          {/* Content */}
          <div>
            <label
              htmlFor="note-content"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Your thoughts
            </label>

            <textarea
              id="note-content"
              rows={6}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Start writing your thoughts..."
              disabled={saving}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:opacity-60"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Saving...
                </>
              ) : (
                <>
                  <Plus size={17} />
                  Save note
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Main Dashboard Component
export default function Home() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch notes from Supabase
 const getNotes = async () => {
  try {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    setNotes(data || []);

  } catch (error) {
    console.error("Fetch notes error:", error);
    setError(error.message || "Unable to load notes.");

  } finally {
    setLoading(false);
  }
};

  // Load notes when page opens
  useEffect(() => {
    getNotes();
  }, []);

  // Handle newly created note
  const handleNoteCreated = (newNote) => {
    setNotes((currentNotes) => [newNote, ...currentNotes]);

    setShowCreateModal(false);

    setSuccessMessage(
      "Your note has been created successfully."
    );
  };

  return (
    <main className="min-h-screen bg-[#f7f7fb] text-slate-800">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-[250px] shrink-0 flex-col border-r border-slate-200/80 bg-white px-5 py-7 lg:flex">

          {/* Logo */}
          <div className="mb-12 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-lg shadow-violet-200">
              <BookOpen size={21} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                NoteSpace
              </h1>

              <p className="text-[11px] font-medium tracking-wide text-slate-400">
                YOUR PERSONAL WORKSPACE
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </div>

          <nav className="space-y-1">
            <div className="flex items-center gap-3 rounded-xl bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700">
              <LayoutDashboard size={18} />
              My Notes
            </div>

            <div className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-500">
              <Clock3 size={18} />
              All Notes
            </div>
          </nav>

          <div className="my-8 border-t border-slate-100" />

          <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Preferences
          </div>

          <div className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-500">
            <Settings size={18} />
            Settings
          </div>

          {/* Sidebar Bottom */}
          <div className="mt-auto rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 p-5 text-white">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
              <Sparkles size={18} />
            </div>

            <h3 className="text-sm font-bold">
              A space for your ideas
            </h3>

            <p className="mt-2 text-xs leading-5 text-violet-100">
              Keep your thoughts organized and all your important notes in one place.
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <section className="min-w-0 flex-1">

          {/* Top Header */}
          <header className="flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/80 px-5 backdrop-blur-md sm:px-8 lg:px-10">

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-600 lg:hidden">
                <BookOpen size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  NoteSpace
                </p>

                <p className="text-xs text-slate-400">
                  Personal workspace
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 sm:flex">
                <Search size={15} className="text-slate-400" />

                <span className="text-xs text-slate-400">
                  Your ideas, organized
                </span>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                N
              </div>
            </div>
          </header>

          {/* Dashboard Content */}
          <div className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">

            {/* Welcome Section */}
            <section className="mb-9 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1.5 text-xs font-semibold text-violet-700">
                  <Sparkles size={13} />
                  Your personal space
                </div>

                <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  Good things start with
                  <span className="text-violet-600"> an idea.</span>
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                  Keep your thoughts, plans, and inspiration organized in one beautiful place.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-xl"
              >
                <Plus size={18} />
                Create new note
              </button>
            </section>

            {/* Stats Cards */}
            <section className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm shadow-slate-100/70">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                    <FileText size={20} />
                  </div>

                  <span className="text-xs font-medium text-slate-400">
                    Total notes
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-3xl font-extrabold tracking-tight text-slate-900">
                    {loading ? "—" : notes.length}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Notes in your workspace
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm shadow-slate-100/70">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                    <CalendarDays size={20} />
                  </div>

                  <span className="text-xs font-medium text-slate-400">
                    Workspace
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                    My Notes
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Your ideas, all in one place
                  </p>
                </div>
              </div>
            </section>

            {/* Success Message */}
            {successMessage && (
              <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <p className="text-sm font-medium text-emerald-700">
                  {successMessage}
                </p>

                <button
                  type="button"
                  onClick={() => setSuccessMessage("")}
                  className="text-sm font-semibold text-emerald-700 hover:text-emerald-900"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Notes Section */}
            <section>

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Your Notes
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Everything you have written so far.
                  </p>
                </div>

                <span className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-500 shadow-sm ring-1 ring-slate-200/70">
                  {loading ? "Loading..." : `${notes.length} notes`}
                </span>
              </div>

              {/* Loading State */}
              {loading && (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-[230px] animate-pulse rounded-2xl bg-slate-200/70"
                    />
                  ))}
                </div>
              )}

              {/* Error State */}
              {!loading && error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                  <h4 className="font-bold text-red-700">
                    Unable to load your notes
                  </h4>

                  <p className="mt-2 text-sm text-red-600">
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={getNotes}
                    className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                  >
                    Try again
                  </button>
                </div>
              )}

              {/* Empty State */}
              {!loading && !error && notes.length === 0 && (
                <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white px-6 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                    <StickyNote size={30} />
                  </div>

                  <h4 className="mt-5 text-lg font-bold text-slate-900">
                    No notes yet
                  </h4>

                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Your workspace is waiting for your first idea. Create a note and start organizing your thoughts.
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                  >
                    <Plus size={17} />
                    Create your first note
                  </button>
                </div>
              )}

              {/* Notes Grid */}
              {!loading && !error && notes.length > 0 && (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {notes.map((note, index) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      index={index}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Footer */}
            <footer className="mt-14 border-t border-slate-200/80 pt-6 text-center">
              <p className="text-xs text-slate-400">
                Made with care · NoteSpace
              </p>
            </footer>
          </div>
        </section>
      </div>

      {/* Create Note Modal */}
      {showCreateModal && (
        <CreateNoteModal
          onClose={() => setShowCreateModal(false)}
          onCreated={handleNoteCreated}
        />
      )}
    </main>
  );
}
