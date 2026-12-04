"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import snapshot from "@/data/github-snapshot.json";
import { isGitHubData, type GitHubData } from "./github-types";

const GitHubContext = createContext<GitHubData>(snapshot);
const cacheKey = "portfolio-github-v2";
const maxAge = 10 * 60 * 1000;

function sameData(a: GitHubData, b: GitHubData) {
  return (
    a.totalContributions === b.totalContributions &&
    a.repositories.length === b.repositories.length &&
    a.repositories[0]?.updatedAt === b.repositories[0]?.updatedAt &&
    a.contributions.length === b.contributions.length &&
    a.contributions.at(-1)?.date === b.contributions.at(-1)?.date
  );
}

export function GitHubProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<GitHubData>(snapshot);
  useEffect(() => {
    let fresh = false;
    try {
      const stored = JSON.parse(localStorage.getItem(cacheKey) || "null");
      if (
        isGitHubData(stored) &&
        Date.now() - Date.parse(stored.fetchedAt) < maxAge &&
        Date.parse(stored.fetchedAt) > Date.parse(snapshot.fetchedAt)
      ) {
        setData(stored);
        fresh = true;
      }
    } catch {
      /* The bundled snapshot is already available. */
    }
    // Data di localStorage masih segar: tidak perlu request jaringan sama sekali.
    if (fresh) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    // Tunda sampai browser idle agar tidak berebut dengan render awal.
    const idle = window.setTimeout(() => {
    fetch("/api/github", { signal: controller.signal, cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("GitHub update unavailable");
        return response.json();
      })
      .then((value) => {
        if (
          !isGitHubData(value) ||
          controller.signal.aborted ||
          Date.parse(value.fetchedAt) < Date.parse(snapshot.fetchedAt)
        )
          return;
        // Hindari render ulang seluruh halaman jika isinya sama dengan data saat ini.
        setData((current) => (sameData(current, value) ? current : value));
        try {
          localStorage.setItem(cacheKey, JSON.stringify(value));
        } catch {
          /* Storage may be disabled. */
        }
      })
      .catch(() => {
        /* Keep the last verified data when offline. */
      })
      .finally(() => clearTimeout(timeout));
    }, 1500);
    return () => {
      window.clearTimeout(idle);
      controller.abort();
      clearTimeout(timeout);
    };
  }, []);
  return (
    <GitHubContext.Provider value={data}>{children}</GitHubContext.Provider>
  );
}

export const useGitHub = () => useContext(GitHubContext);
