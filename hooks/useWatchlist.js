import { useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "@cinesnap_watchlist";

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const json = await AsyncStorage.getItem(KEY);
      setWatchlist(json ? JSON.parse(json) : []);
    } catch (e) {
      console.warn("load watchlist error:", e);
    }
    setLoading(false);
  }, []);

  const add = useCallback(async (movie) => {
    try {
      const json = await AsyncStorage.getItem(KEY);
      const list = json ? JSON.parse(json) : [];
      if (list.some((m) => m.id === movie.id)) {
        return { success: false, message: "Already in watchlist" };
      }
      const updated = [
        ...list,
        { ...movie, addedAt: new Date().toISOString() },
      ];
      await AsyncStorage.setItem(KEY, JSON.stringify(updated));
      return { success: true, message: "Added to watchlist!" };
    } catch (e) {
      console.warn("add watchlist error:", e);
      return { success: false, message: "Failed to save" };
    }
  }, []);

  const remove = useCallback(async (movieId) => {
    try {
      const json = await AsyncStorage.getItem(KEY);
      const list = json ? JSON.parse(json) : [];
      const updated = list.filter((m) => m.id !== movieId);
      await AsyncStorage.setItem(KEY, JSON.stringify(updated));
      setWatchlist(updated);
    } catch (e) {
      console.warn("remove watchlist error:", e);
    }
  }, []);

  const clearAll = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(KEY);
      setWatchlist([]);
    } catch (e) {
      console.warn("clearAll watchlist error:", e);
    }
  }, []);

  return { watchlist, loading, load, add, remove, clearAll };
}
