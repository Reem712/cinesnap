import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Keyboard,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { searchMovies } from "../api/movieApi";
import MovieCard from "../components/MovieCard";
import { useWatchlist } from "../hooks/useWatchlist";

const QUICK = ["Action", "Comedy", "Horror", "Sci-Fi", "Drama", "Thriller"];

export default function SearchScreen({ navigation, route }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const timer = useRef(null);
  const { add } = useWatchlist();

  useEffect(() => {
    if (route.params && route.params.query) {
      setQuery(route.params.query);
      doSearch(route.params.query);
    }
  }, [route.params]);

  function onChange(text) {
    setQuery(text);
    if (timer.current) clearTimeout(timer.current);
    if (text.trim().length < 2) {
      setResults([]);
      setSearched(false);
      return;
    }
    timer.current = setTimeout(() => doSearch(text), 500);
  }

  async function doSearch(q) {
    Keyboard.dismiss();
    setLoading(true);
    setSearched(true);
    const r = await searchMovies(q);
    setResults(r.data);
    setLoading(false);
  }

  async function handleAdd(movie) {
    const r = await add(movie);
    Alert.alert(
      r.success ? "Added!" : "Note",
      r.success ? `${movie.title} added to watchlist.` : r.message
    );
  }

  return (
    <SafeAreaView style={s.container} edges={["top"]}>
      <View style={s.header}>
        <Text style={s.title}>Search</Text>
      </View>

      {/* Search bar */}
      <View style={s.bar}>
        <Ionicons
          name="search-outline"
          size={18}
          color="#555"
          style={{ marginRight: 10 }}
        />
        <TextInput
          style={s.input}
          value={query}
          onChangeText={onChange}
          placeholder="Movies, genres…"
          placeholderTextColor="#555"
          returnKeyType="search"
          onSubmitEditing={() => query.trim() && doSearch(query)}
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              setQuery("");
              setResults([]);
              setSearched(false);
            }}
          >
            <Ionicons name="close-circle" size={18} color="#555" />
          </TouchableOpacity>
        )}
      </View>

      {loading && (
        <View style={s.center}>
          <ActivityIndicator color="#fff" />
        </View>
      )}

      {!loading && !searched && (
        <View style={s.suggestions}>
          <Text style={s.suggestLabel}>Browse by genre</Text>
          <View style={s.pills}>
            {QUICK.map((g) => (
              <TouchableOpacity
                key={g}
                style={s.pill}
                onPress={() => {
                  setQuery(g);
                  doSearch(g);
                }}
              >
                <Text style={s.pillText}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {!loading && searched && (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            results.length > 0 ? (
              <Text style={s.count}>
                {results.length} results for "{query}"
              </Text>
            ) : null
          }
          ListEmptyComponent={
            <View style={s.center}>
              <Ionicons name="film-outline" size={48} color="#2a2a2a" />
              <Text style={s.emptyText}>No results found</Text>
            </View>
          }
          renderItem={({ item }) => (
            <MovieCard
              movie={item}
              compact
              onPress={() =>
                navigation.navigate("MovieDetails", { movie: item })
              }
              onAdd={handleAdd}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f0f" },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: "800", color: "#fff" },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    marginHorizontal: 20,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  input: { flex: 1, fontSize: 14, color: "#fff" },
  center: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { color: "#555", fontSize: 14 },
  suggestions: { paddingHorizontal: 20, paddingTop: 24 },
  suggestLabel: { fontSize: 13, color: "#555", marginBottom: 12 },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: {
    backgroundColor: "#1a1a1a",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  pillText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  count: { fontSize: 12, color: "#555", marginBottom: 12 },
});
