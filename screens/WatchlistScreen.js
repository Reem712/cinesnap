import React, { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import { useWatchlist } from "../hooks/useWatchlist";
import MovieCard from "../components/MovieCard";

export default function WatchlistScreen({ navigation }) {
  const focused = useIsFocused();
  const { watchlist, loading, load, remove, clearAll } = useWatchlist();

  useEffect(() => {
    if (focused) load();
  }, [focused, load]);

  function confirmRemove(movie) {
    Alert.alert("Remove", `Remove "${movie.title}" from watchlist?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => remove(movie.id),
      },
    ]);
  }

  function confirmClear() {
    Alert.alert("Clear all", "Remove all movies from watchlist?", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: clearAll },
    ]);
  }

  function formatDate(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  return (
    <SafeAreaView style={s.container} edges={["top"]}>
      <View style={s.header}>
        <View>
          <Text style={s.title}>Watchlist</Text>
          <Text style={s.sub}>
            {watchlist.length} movie{watchlist.length !== 1 ? "s" : ""}
          </Text>
        </View>
        {watchlist.length > 0 && (
          <TouchableOpacity style={s.clearBtn} onPress={confirmClear}>
            <Ionicons name="trash-outline" size={14} color="#e55" />
            <Text style={s.clearText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={watchlist}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="bookmark-outline" size={52} color="#2a2a2a" />
            <Text style={s.emptyTitle}>Empty watchlist</Text>
            <Text style={s.emptySub}>Add movies you want to watch later.</Text>
            <TouchableOpacity
              style={s.browseBtn}
              onPress={() => navigation.navigate("Search")}
            >
              <Text style={s.browseBtnText}>Browse Movies</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View>
            <View style={s.dateRow}>
              <Ionicons name="time-outline" size={12} color="#444" />
              <Text style={s.dateText}>Added {formatDate(item.addedAt)}</Text>
              <TouchableOpacity
                onPress={() => confirmRemove(item)}
                style={{ marginLeft: "auto" }}
              >
                <Ionicons name="close-circle-outline" size={18} color="#444" />
              </TouchableOpacity>
            </View>
            <MovieCard
              movie={item}
              compact
              showAdd={false}
              onPress={() =>
                navigation.navigate("MovieDetails", { movie: item })
              }
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f0f" },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0f0f0f",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: { fontSize: 24, fontWeight: "800", color: "#fff" },
  sub: { fontSize: 12, color: "#555", marginTop: 2 },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#1a1a1a",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  clearText: { color: "#e55", fontSize: 12, fontWeight: "700" },
  list: { paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 6,
  },
  dateText: { fontSize: 11, color: "#444" },
  empty: { alignItems: "center", paddingTop: 80, gap: 8 },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginTop: 12,
  },
  emptySub: { fontSize: 13, color: "#444", textAlign: "center" },
  browseBtn: {
    marginTop: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  browseBtnText: { color: "#111", fontWeight: "700", fontSize: 14 },
});
