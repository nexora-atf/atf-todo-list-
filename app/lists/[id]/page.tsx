"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import createClient from "@/lib/supabase/client";
import useRequireUser from "@/lib/useUser";
import Header from "@/components/Header";

type Item = { id: number; text: string; done: boolean };

function ListContent() {
  const user = useRequireUser();
  const listId = Number(useParams<{ id: string }>().id);
  const [listName, setListName] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    const [l, i] = await Promise.all([
      supabase.from("lists").select("name").eq("id", listId).single(),
      supabase
        .from("items")
        .select("id, text, done")
        .eq("list_id", listId)
        .order("created_at"),
    ]);
    if (l.error) return setError("List not found.");
    setListName(l.data.name);
    if (i.error) setError(i.error.message);
    else setItems(i.data);
  }, [listId]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  async function run(p: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await p;
    if (error) setError(error.message);
    else {
      setError("");
      load();
    }
  }

  function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return setError("Write something to add.");
    run(
      createClient()
        .from("items")
        .insert({ text: text.trim(), list_id: listId }),
    );
    setText("");
  }

  function editItem(it: Item) {
    const next = prompt("Edit item", it.text)?.trim();
    if (next)
      run(createClient().from("items").update({ text: next }).eq("id", it.id));
  }

  const sorted = [...items].sort((a, b) => Number(a.done) - Number(b.done));
  const open = items.filter((i) => !i.done).length;

  if (!user) return null;

  return (
    <>
      <Header />
      <main className="wrap stack">
        <Link href="/" className="muted">
          &larr; All lists
        </Link>
        <h1>{listName}</h1>
        <p className="muted">{open} open</p>
        <form className="row" onSubmit={addItem}>
          <input
            placeholder="Add an item"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="btn" type="submit">
            Add item
          </button>
        </form>
        {error && <p className="msg err">{error}</p>}
        {items.length === 0 && (
          <p className="muted">
            This list is empty. Add your first item above.
          </p>
        )}
        <ul className="items">
          {sorted.map((it) => (
            <li key={it.id} className={it.done ? "item done" : "item"}>
              <input
                type="checkbox"
                checked={it.done}
                aria-label={`Mark "${it.text}" as done`}
                onChange={() =>
                  run(
                    createClient()
                      .from("items")
                      .update({ done: !it.done })
                      .eq("id", it.id),
                  )
                }
              />
              <span className="grow">{it.text}</span>
              <button className="btn ghost" onClick={() => editItem(it)}>
                Edit
              </button>
              <button
                className="btn ghost danger"
                onClick={() =>
                  run(createClient().from("items").delete().eq("id", it.id))
                }
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
export default function ListPage() {
  return (
    <Suspense fallback={<p className="muted">Loading...</p>}>
      <ListContent />
    </Suspense>
  );
}
