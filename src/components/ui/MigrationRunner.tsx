// src/components/ui/MigrationRunner.tsx
// Client component that triggers the one-time localStorage→Supabase migration
"use client";
import { useEffect } from "react";
import { runMigrationIfNeeded } from "@/lib/migration";

export default function MigrationRunner() {
  useEffect(() => {
    runMigrationIfNeeded().catch(console.warn);
  }, []);
  return null;
}
