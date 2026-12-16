"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import createClient from "@/lib/supabase/client";
import useRequireUser from "@/lib/useUser";
import Header from "@/components/Header";

type List = { id: number; name: string; items: { done: boolean }[] };

export default function ListsPage() {
  const user = useRequireUser();
  const [lists, setLists] = useState<List[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await createClient()
      .from("lists")
      .select("id, name, items(done)")
      .order("created_at");
    if (error) setError(error.message);
    else setLists(data as List[]);
    setLoaded(true);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) load();
  }, [user, load]);

  async function addList(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Give your list a name.");
    const { error } = await createClient()
      .from("lists")
      .insert({ name: name.trim(), user_id: user!.id });
    if (error) return setError(error.message);
    setName("");
    setError("");
    load();
  }

  async function renameList(l: List) {
    const next = prompt("Rename list", l.name)?.trim();
    if (!next) return;
    const { error } = await createClient()
      .from("lists")
      .update({ name: next })
      .eq("id", l.id);
    if (error) setError(error.message);
    else load();
  }

  async function deleteList(l: List) {
    if (
      !confirm(`Delete "${l.name}" and all its items? This cannot be undone.`)
    )
      return;
    const { error } = await createClient()
      .from("lists")
      .delete()
      .eq("id", l.id);
    if (error) setError(error.message);
    else load();
  }

  if (!user) return null;

  return (
    <>
      <Header />
      <main className="wrap stack">
        <h1>My lists</h1>
        <form className="row" onSubmit={addList}>
          <input
            placeholder="New list name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="btn" type="submit">
            Add list
          </button>
        </form>
        {error && <p className="msg err">{error}</p>}
        {loaded && lists.length === 0 && (
          <p className="muted">No lists yet. Create your first list above.</p>
        )}
        <div className="grid">
          {lists.map((l) => (
            <div key={l.id} className="card stack">
              <Link href={`/lists/${l.id}`} className="list-name">
                {l.name}
              </Link>
              <p className="muted">
                {l.items.filter((i) => !i.done).length} open
              </p>
              <div className="row">
                <button className="btn ghost" onClick={() => renameList(l)}>
                  Rename
                </button>
                <button
                  className="btn ghost danger"
                  onClick={() => deleteList(l)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
