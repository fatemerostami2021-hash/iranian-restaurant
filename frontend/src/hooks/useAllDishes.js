// src/hooks/useAllDishes.js
// One shared fetch of the whole menu. The menu page and the search panel both use it,
// so the dishes are requested from the server only once per visit.
import { useState, useEffect } from 'react';
import { fetchDishes } from '../services/dishService';

const ORDER = { main: 0, combo: 1, breakfast: 2, appetizer: 3, drinks: 4, dessert: 5 };
const sortDishes = (list) =>
  [...list].sort((a, b) => (ORDER[a.category] ?? 99) - (ORDER[b.category] ?? 99));

let cache = null;      // sorted dishes
let inflight = null;   // promise while loading

function load() {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetchDishes('all')
      .then((data) => {
        cache = sortDishes(Array.isArray(data) ? data : []);
        return cache;
      })
      .finally(() => { inflight = null; });
  }
  return inflight;
}

export function useAllDishes({ enabled = true } = {}) {
  const [dishes, setDishes] = useState(cache || []);
  const [loading, setLoading] = useState(!cache && enabled);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled) return undefined;
    if (cache) { setDishes(cache); setLoading(false); return undefined; }
    let cancelled = false;
    setLoading(true);
    load()
      .then((data) => { if (!cancelled) { setDishes(data); setError(null); } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load dishes'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [enabled]);

  return { dishes, loading, error };
}
