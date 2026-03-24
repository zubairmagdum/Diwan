"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "diwan_enabled_books";

/**
 * Shared hook for book selection state.
 * Persists to localStorage so settings survive navigation.
 * 
 * - null means "all books" (default before user changes anything)
 * - Set<string> means specific book IDs are enabled
 */
export function useBookSelection() {
  const [enabledBooks, setEnabledBooks] = useState<Set<string> | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setEnabledBooks(new Set(parsed));
        }
      }
    } catch {
      // No stored selection — all books enabled
    }
    setLoaded(true);
  }, []);

  // Persist to localStorage on change
  useEffect(() => {
    if (!loaded) return;
    if (enabledBooks === null) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(enabledBooks)));
    }
  }, [enabledBooks, loaded]);

  const setEnabled = useCallback((books: Set<string>) => {
    setEnabledBooks(books);
  }, []);

  const clearSelection = useCallback(() => {
    setEnabledBooks(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    enabledBooks,
    setEnabledBooks: setEnabled,
    clearSelection,
    loaded,
  };
}

/**
 * Get enabled book IDs from localStorage (for non-hook contexts).
 * Returns null if all books are enabled.
 */
export function getEnabledBookIds(): string[] | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {}
  return null;
}
