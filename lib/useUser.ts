"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import createClient from "@/lib/supabase/client";

// Returns the logged-in user. Sends signed-out visitors to /login.
export default function useRequireUser() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (data.user) setUser(data.user);
        else router.replace("/login");
      });
  }, [router]);

  return user;
}
