"use client";

import React, { useState, useEffect } from "react";
import { id } from "@instantdb/react";
import db from "@/lib/db";

function randomHandle() {
  const adjectives = ["Quiet", "Wild", "Gentle", "Bold", "Soft", "Bright"];
  const nouns = ["River", "Stone", "Meadow", "Star", "Breeze", "Dawn"];
  const a = adjectives[Math.floor(Math.random() * adjectives.length)];
  const n = nouns[Math.floor(Math.random() * nouns.length)];
  const s = Math.floor(Math.random() * 9000) + 1000;
  return `${a}${n}${s}`;
}

export default function Home() {
  const { isLoading, error } = db.useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <p className="text-stone-600">Loading…</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 p-4">
        <p className="text-red-600">Error: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <db.SignedOut>
        <Login />
      </db.SignedOut>
      <db.SignedIn>
        <Main />
      </db.SignedIn>
    </div>
  );
}

function Login() {
  const [sentEmail, setSentEmail] = useState("");

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
        {!sentEmail ? (
          <EmailStep onSendEmail={setSentEmail} />
        ) : (
          <CodeStep sentEmail={sentEmail} onBack={() => setSentEmail("")} />
        )}
      </div>
    </div>
  );
}

function EmailStep({ onSendEmail }: { onSendEmail: (email: string) => void }) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const inputEl = inputRef.current!;
    const email = inputEl.value.trim();
    if (!email) return;
    onSendEmail(email);
    db.auth.sendMagicCode({ email }).catch((err: { body?: { message?: string } }) => {
      alert("Uh oh: " + (err.body?.message ?? String(err)));
      onSendEmail("");
    });
  };
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold tracking-tight">Sign in</h2>
      <p className="text-sm text-stone-600">
        Enter your email and we&apos;ll send you a code. New here? We&apos;ll create
        your account when you verify.
      </p>
      <input
        ref={inputRef}
        type="email"
        className="rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600"
        placeholder="you@example.com"
        required
        autoFocus
      />
      <button
        type="submit"
        className="rounded-lg bg-amber-700 px-4 py-2 font-medium text-white hover:bg-amber-800"
      >
        Send code
      </button>
    </form>
  );
}

function CodeStep({
  sentEmail,
  onBack,
}: {
  sentEmail: string;
  onBack: () => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const inputEl = inputRef.current!;
    const code = inputEl.value.trim();
    db.auth.signInWithMagicCode({ email: sentEmail, code }).catch((err: { body?: { message?: string } }) => {
      inputEl.value = "";
      alert("Uh oh: " + (err.body?.message ?? String(err)));
    });
  };
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold tracking-tight">Enter code</h2>
      <p className="text-sm text-stone-600">
        We sent a code to <strong>{sentEmail}</strong>. Check your inbox and paste it
        below.
      </p>
      <input
        ref={inputRef}
        type="text"
        className="rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600"
        placeholder="123456…"
        required
        autoFocus
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-stone-300 px-4 py-2 font-medium text-stone-700 hover:bg-stone-50"
        >
          Back
        </button>
        <button
          type="submit"
          className="flex-1 rounded-lg bg-amber-700 px-4 py-2 font-medium text-white hover:bg-amber-800"
        >
          Verify
        </button>
      </div>
    </form>
  );
}

function Main() {
  const user = db.useUser();
  const { isLoading, error, data } = db.useQuery({
    poems: {
      $: { order: { createdAt: "desc" } },
      author: {},
    },
  });

  // Ensure profile exists (id = user id) so we can link poems to author
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: profileData } = await db.queryOnce({
        profiles: { $: { where: { id: user.id } } },
      });
      if (cancelled) return;
      if (!profileData?.profiles?.length) {
        await db.transact(
          db.tx.profiles[user.id]
            .update({ handle: randomHandle() })
            .link({ user: user.id }),
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const poems = data?.poems ?? [];

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <header className="mb-10 flex flex-col gap-4 border-b border-stone-200 pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Poetry share</h1>
          <p className="text-sm text-stone-600">Signed in as {user.email}</p>
        </div>
        <button
          type="button"
          onClick={() => db.auth.signOut()}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
        >
          Sign out
        </button>
      </header>

      <section className="mb-10 rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-medium">Post a poem</h2>
        <PostPoemForm authorId={user.id} />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-medium">All poems</h2>
        {isLoading && <p className="text-stone-500">Loading poems…</p>}
        {error && <p className="text-red-600">Error: {error.message}</p>}
        {!isLoading && !error && poems.length === 0 && (
          <p className="text-stone-500">No poems yet. Be the first to post.</p>
        )}
        <ul className="space-y-6">
          {poems.map((poem) => (
            <li
              key={poem.id}
              className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-stone-900">{poem.title}</h3>
              <p className="mt-1 text-xs text-stone-500">
                {poem.author?.handle ?? "Poet"} ·{" "}
                {new Date(poem.createdAt).toLocaleString()}
              </p>
              <pre className="mt-4 whitespace-pre-wrap font-sans text-stone-800">
                {poem.body}
              </pre>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function PostPoemForm({ authorId }: { authorId: string }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSubmitting(true);
    try {
      await db.transact(
        db.tx.poems[id()]
          .update({
            title: title.trim(),
            body: body.trim(),
            createdAt: Date.now(),
          })
          .link({ author: authorId }),
      );
      setTitle("");
      setBody("");
    } catch (err) {
      console.error(err);
      alert("Could not post poem. Check permissions and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600"
        placeholder="Title"
        disabled={submitting}
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        className="min-h-[120px] rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600"
        placeholder="Poem body"
        disabled={submitting}
      />
      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-amber-700 px-4 py-2 font-medium text-white hover:bg-amber-800 disabled:opacity-50"
      >
        {submitting ? "Posting…" : "Post poem"}
      </button>
    </form>
  );
}
