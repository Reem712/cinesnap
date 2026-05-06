import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getGenreLabel } from "../api/movieApi";

export default function MovieCard({
  movie,
  onPress,
  onAdd,
  showAdd = true,
  compact = false,
}) {
  const year = movie.release_date ? movie.release_date.split("-")[0] : "";
  const genre = movie.genre_ids && movie.genre_ids[0]
    ? getGenreLabel(movie.genre_ids[0])
    : "Film";
  const posterUri =
    movie.poster_path ||
    "https://via.placeholder.com/200x300/1a1a1a/555555?text=No+Image";

  if (compact) {
    return (
      <TouchableOpacity
        style={s.compact}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Image source={{ uri: posterUri }} style={s.compactImage} resizeMode="cover" />
        <View style={s.compactInfo}>
          <Text style={s.compactTitle} numberOfLines={2}>
            {movie.title}
          </Text>
          <Text style={s.compactMeta}>
            {genre} · {year}
          </Text>
          <View style={s.ratingRow}>
            <Ionicons name="star" size={11} color="#F5C518" />
            <Text style={s.ratingText}>
              {movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
            </Text>
          </View>
        </View>
        {showAdd && (
          <TouchableOpacity
            onPress={() => onAdd && onAdd(movie)}
            style={s.addBtn}
          >
            <Ionicons name="add" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.85}>
      <Image source={{ uri: posterUri }} style={s.poster} resizeMode="cover" />
      <View style={s.overlay} />
      <View style={s.badge}>
        <Ionicons name="star" size={10} color="#F5C518" />
        <Text style={s.badgeText}>
          {movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
        </Text>
      </View>
      {showAdd && (
        <TouchableOpacity
          style={s.addOverlay}
          onPress={() => onAdd && onAdd(movie)}
        >
          <Ionicons name="bookmark-outline" size={18} color="#fff" />
        </TouchableOpacity>
      )}
      <View style={s.info}>
        <Text style={s.genreText}>{genre}</Text>
        <Text style={s.title} numberOfLines={2}>
          {movie.title}
        </Text>
        <Text style={s.year}>{year}</Text>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  card: {
    width: 140,
    height: 210,
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 12,
    backgroundColor: "#1a1a1a",
  },
  poster: { width: "100%", height: "100%", position: "absolute" },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  badge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 3,
  },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  addOverlay: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 20,
    padding: 6,
  },
  info: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
  },
  genreText: {
    fontSize: 10,
    color: "rgba(255,255,255,0.55)",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  title: { fontSize: 13, fontWeight: "700", color: "#fff", marginTop: 2 },
  year: { fontSize: 11, color: "rgba(255,255,255,0.45)", marginTop: 2 },

  compact: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    marginBottom: 10,
    overflow: "hidden",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  compactImage: { width: 70, height: 100 },
  compactInfo: { flex: 1, padding: 12 },
  compactTitle: { fontSize: 14, fontWeight: "700", color: "#fff" },
  compactMeta: { fontSize: 12, color: "#666", marginTop: 3 },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 6,
  },
  ratingText: { fontSize: 12, fontWeight: "700", color: "#fff" },
  addBtn: {
    width: 44,
    height: 100,
    backgroundColor: "#2a2a2a",
    justifyContent: "center",
    alignItems: "center",
  },
});
