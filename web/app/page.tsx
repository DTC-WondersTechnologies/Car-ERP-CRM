"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Static-export friendly redirect: GitHub Pages has no server redirects.
export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
      Opening dashboard…
    </main>
  );
}
