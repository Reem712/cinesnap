import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { fetchTrending, fetchNowPlaying } from "../api/movieApi";
import MovieCard from "../components/MovieCard";
import { useWatchlist } from "../hooks/useWatchlist";

export default function HomeScreen({ navigation, user }) {
  const [trending, setTrending] = useState([]);
  const [nowPlaying, setNowPlaying] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { add } = useWatchlist();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const [t, n] = await Promise.all([fetchTrending(), fetchNowPlaying()]);
    setTrending(t.data);
    setNowPlaying(n.data);
    setLoading(false);
  }

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function handleAdd(movie) {
    const r = await add(movie);
    Alert.alert(
      r.success ? "Added!" : "Note",
      r.success ? `${movie.title} added to watchlist.` : r.message
    );
  }

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator color="#fff" size="large" />
      </View>
    );
  }

  const first = user && user.name ? user.name.split(" ")[0] : "there";

  return (
    <SafeAreaView style={s.container} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0f0f" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#fff"
          />
        }
      >
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.greeting}>Hello, {first}</Text>
            <Text style={s.title}>What to watch?</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate("Search")}>
            <Ionicons name="search-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Trending */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Trending this week</Text>
          <FlatList
            data={trending}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 4 }}
            renderItem={({ item }) => (
              <MovieCard
                movie={item}
                onPress={() =>
                  navigation.navigate("MovieDetails", { movie: item })
                }
                onAdd={handleAdd}
              />
            )}
          />
        </View>

        {/* Now Playing */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Now playing</Text>
          <View style={s.list}>
            {nowPlaying.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                compact
                onPress={() =>
                  navigation.navigate("MovieDetails", { movie })
                }
                onAdd={handleAdd}
              />
            ))}
          </View>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f0f" },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0f0f0f",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  greeting: { fontSize: 13, color: "#555" },
  title: { fontSize: 24, fontWeight: "800", color: "#fff", marginTop: 2 },
  section: { marginBottom: 28 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  list: { paddingHorizontal: 20 },
});
