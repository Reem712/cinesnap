import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { getGenreLabel } from "../api/movieApi";
import { useWatchlist } from "../hooks/useWatchlist";

export default function MovieDetailsScreen({ navigation, route }) {
  const { movie } = route.params;
  const { add } = useWatchlist();
  const [saving, setSaving] = useState(false);

  const year = movie.release_date ? movie.release_date.split("-")[0] : "";
  const genres = (movie.genre_ids || []).map(getGenreLabel).join(" · ");
  const backdropUri =
    movie.backdrop_path ||
    movie.poster_path ||
    "https://via.placeholder.com/400x220/1a1a1a/555555?text=No+Image";

  async function handleAdd() {
    setSaving(true);
    const r = await add(movie);
    setSaving(false);
    Alert.alert(
      r.success ? "Added!" : "Note",
      r.success ? `${movie.title} added to watchlist.` : r.message
    );
  }

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />

      {/* Backdrop */}
      <View style={s.backdrop}>
        <Image
          source={{ uri: backdropUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
        <View style={s.backdropOverlay} />
        <SafeAreaView style={s.controls} edges={["top"]}>
          <TouchableOpacity
            style={s.iconBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={20} color="#fff" />
          </TouchableOpacity>
        </SafeAreaView>
      </View>

      {/* Content */}
      <ScrollView style={s.sheet} showsVerticalScrollIndicator={false}>
        {/* Title area */}
        <View style={s.titleArea}>
          <View style={s.ratingPill}>
            <Ionicons name="star" size={12} color="#F5C518" />
            <Text style={s.ratingVal}>
              {movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
            </Text>
          </View>
          <Text style={s.movieTitle}>{movie.title}</Text>
          <Text style={s.meta}>
            {year}
            {genres ? ` · ${genres}` : ""}
          </Text>
        </View>

        {/* Add to watchlist */}
        <View style={s.actions}>
          <TouchableOpacity
            style={[s.addBtn, saving && { opacity: 0.6 }]}
            onPress={handleAdd}
            disabled={saving}
          >
            <Ionicons name="bookmark-outline" size={16} color="#111" />
            <Text style={s.addBtnText}>
              {saving ? "Saving…" : "Add to Watchlist"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Overview */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Overview</Text>
          <Text style={s.overview}>
            {movie.overview || "No overview available."}
          </Text>
        </View>

        {/* Details grid */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Details</Text>
          <View style={s.grid}>
            {[
              { label: "Release", value: movie.release_date || "—" },
              {
                label: "Rating",
                value: movie.vote_average
                  ? `${movie.vote_average.toFixed(1)} / 10`
                  : "N/A",
              },
              { label: "Genre", value: genres || "—" },
              { label: "Language", value: "English" },
            ].map((d) => (
              <View key={d.label} style={s.gridItem}>
                <Text style={s.gridLabel}>{d.label}</Text>
                <Text style={s.gridValue}>{d.value}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0f0f0f" },
  backdrop: { height: 260 },
  backdropOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  controls: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  sheet: { flex: 1, paddingHorizontal: 20 },
  titleArea: { paddingTop: 20, marginBottom: 20 },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#1a1a1a",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  ratingVal: { color: "#fff", fontSize: 12, fontWeight: "700" },
  movieTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#fff",
    lineHeight: 32,
  },
  meta: { fontSize: 13, color: "#555", marginTop: 6 },
  actions: { marginBottom: 24 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 13,
    justifyContent: "center",
  },
  addBtnText: { color: "#111", fontWeight: "700", fontSize: 14 },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 10,
  },
  overview: { fontSize: 14, color: "#888", lineHeight: 22 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  gridItem: {
    backgroundColor: "#1a1a1a",
    borderRadius: 10,
    padding: 12,
    width: "47%",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  gridLabel: { fontSize: 11, color: "#555", marginBottom: 4 },
  gridValue: { fontSize: 13, fontWeight: "600", color: "#fff" },
});
