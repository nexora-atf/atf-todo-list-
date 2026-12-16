"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import createClient from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!email.trim()) return setError("Enter your email.");
    if (!password) return setError("Enter your password.");

    setLoading(true);
    const supabase = createClient();
    const creds = { email: email.trim(), password };

    if (isSignup) {
      const { data, error } = await supabase.auth.signUp(creds);
      if (error) setError(error.message);
      else if (data.user?.identities?.length === 0)
        setError("An account with this email already exists. Log in instead.");
      else if (data.session) router.push("/");
      else setMessage("Account created. Check your email to confirm it, then log in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword(creds);
      if (error) setError(error.message);
      else router.push("/");
    }
    setLoading(false);
  }

  return (
    <main className="auth">
      <form className="card stack" onSubmit={handleSubmit}>
        <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Please wait..." : isSignup ? "Sign up" : "Log in"}
        </button>
        {error && <p className="msg err">{error}</p>}
        {message && <p className="msg ok">{message}</p>}
        <p className="muted">
          {isSignup ? "Already have an account? " : "New here? "}
          <Link href={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Log in" : "Sign up"}
          </Link>
        </p>
      </form>
    </main>
  );
}
