"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import createClient from "@/lib/supabase/client";

export default function Header() {
  const router = useRouter();
  async function logout() {
    await createClient().auth.signOut();
    router.replace("/login");
  }
  return (
    <header className="bar">
      <Link href="/" className="brand">Tasks</Link>
      <button className="btn ghost" onClick={logout}>Log out</button>
    </header>
  );
}
