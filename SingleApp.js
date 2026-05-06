// ============================================================
//  CineSnap — All-in-one App.js for Expo Snack
// ============================================================

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View, Text, Image, TextInput, FlatList, ScrollView,
  TouchableOpacity, ActivityIndicator, StyleSheet, Alert,
  Switch, Keyboard, StatusBar, RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useIsFocused } from "@react-navigation/native";

// ============================================================
//  CONFIG & MOCK DATA
// ============================================================

const TMDB_API_KEY = "YOUR_TMDB_API_KEY_HERE";
const TMDB_BASE = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const BG_BASE = "https://image.tmdb.org/t/p/w780";
const KEY_SET = TMDB_API_KEY !== "YOUR_TMDB_API_KEY_HERE" && TMDB_API_KEY.length > 10;

const GENRES = {
  28:"Action", 12:"Adventure", 16:"Animation", 35:"Comedy",
  80:"Crime", 18:"Drama", 14:"Fantasy", 27:"Horror",
  9648:"Mystery", 10749:"Romance", 878:"Sci-Fi", 53:"Thriller",
};

const MOCK = [
  { id:"1", title:"Dune: Part Two", release_date:"2024-03-01", vote_average:8.4, genre_ids:[878,12],
    overview:"Paul Atreides unites with the Fremen to wage war against the Harkonnens.",
    poster_path:"https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    backdrop_path:"https://image.tmdb.org/t/p/w780/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg" },
  { id:"2", title:"Oppenheimer", release_date:"2023-07-21", vote_average:8.1, genre_ids:[18,53],
    overview:"The story of J. Robert Oppenheimer and the development of the atomic bomb.",
    poster_path:"https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    backdrop_path:"https://image.tmdb.org/t/p/w780/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg" },
  { id:"3", title:"Poor Things", release_date:"2023-12-08", vote_average:7.8, genre_ids:[14,35],
    overview:"A young woman brought back to life embarks on a journey of self-discovery.",
    poster_path:"https://image.tmdb.org/t/p/w500/kCGlIMHnOm8JPXNbpXHoescQr3r.jpg",
    backdrop_path:"https://image.tmdb.org/t/p/w780/rng6b0omNpMmsTz3s17OGF3dTfL.jpg" },
  { id:"4", title:"Alien: Romulus", release_date:"2024-08-16", vote_average:7.2, genre_ids:[27,878],
    overview:"Young colonists face the most terrifying life form in the universe.",
    poster_path:"https://image.tmdb.org/t/p/w500/b33nnKl1GSFbao4l3fZDDqsMx0F.jpg",
    backdrop_path:"https://image.tmdb.org/t/p/w780/9SSEUrSqhljBMzRe4aBTh17LP9Q.jpg" },
  { id:"5", title:"Deadpool & Wolverine", release_date:"2024-07-26", vote_average:7.7, genre_ids:[28,35],
    overview:"Deadpool teams up with Wolverine in a mission across the multiverse.",
    poster_path:"https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
    backdrop_path:"https://image.tmdb.org/t/p/w780/yDHYTfA3R0jFYba16jBB1ef8oIt.jpg" },
  { id:"6", title:"Inside Out 2", release_date:"2024-06-14", vote_average:7.9, genre_ids:[16,35],
    overview:"Riley enters adolescence and new emotions show up at headquarters.",
    poster_path:"https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    backdrop_path:"https://image.tmdb.org/t/p/w780/xg27NrXi7VXCGUr7MG75UqLl21M.jpg" },
];

// ============================================================
//  API HELPERS
// ============================================================

function mapMovie(item) {
  return {
    id: String(item.id),
    title: item.title || "Unknown",
    overview: item.overview || "",
    release_date: item.release_date || "",
    vote_average: parseFloat(item.vote_average || 0),
    genre_ids: item.genre_ids || [],
    poster_path: item.poster_path ? `${IMG_BASE}${item.poster_path}` : null,
    backdrop_path: item.backdrop_path ? `${BG_BASE}${item.backdrop_path}` : null,
  };
}

async function tmdbFetch(path) {
  const sep = path.includes("?") ? "&" : "?";
  const url = `${TMDB_BASE}${path}${sep}api_key=${TMDB_API_KEY}&language=en-US`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchTrending() {
  if (!KEY_SET) return { data: MOCK };
  try {
    const j = await tmdbFetch("/trending/movie/week");
    return { data: (j.results || []).slice(0, 10).map(mapMovie) };
  } catch (e) { return { data: MOCK }; }
}

async function fetchNowPlaying() {
  if (!KEY_SET) return { data: MOCK.slice(0, 4) };
  try {
    const j = await tmdbFetch("/movie/now_playing");
    return { data: (j.results || []).slice(0, 8).map(mapMovie) };
  } catch (e) { return { data: MOCK.slice(0, 4) }; }
}

async function searchMovies(query) {
  if (!KEY_SET || !query.trim()) {
    const q = query.toLowerCase();
    const f = MOCK.filter(m => m.title.toLowerCase().includes(q) || m.overview.toLowerCase().includes(q));
    return { data: f.length ? f : MOCK };
  }
  try {
    const j = await tmdbFetch(`/search/movie?query=${encodeURIComponent(query)}`);
    return { data: (j.results || []).slice(0, 15).map(mapMovie) };
  } catch (e) { return { data: MOCK }; }
}

function getGenre(id) { return GENRES[id] || "Film"; }

// ============================================================
//  STORAGE KEYS
// ============================================================

const USER_KEY = "@cinesnap_user";
const LIST_KEY = "@cinesnap_watchlist";

// ============================================================
//  MOVIECARD COMPONENT
// ============================================================

function MovieCard({ movie, onPress, onAdd, showAdd = true, compact = false }) {
  const year = movie.release_date ? movie.release_date.split("-")[0] : "";
  const genre = movie.genre_ids && movie.genre_ids[0] ? getGenre(movie.genre_ids[0]) : "Film";
  const poster = movie.poster_path || "https://via.placeholder.com/200x300/1a1a1a/555?text=?";

  if (compact) {
    return (
      <TouchableOpacity style={cc.wrap} onPress={onPress} activeOpacity={0.8}>
        <Image source={{ uri: poster }} style={cc.img} resizeMode="cover" />
        <View style={cc.info}>
          <Text style={cc.title} numberOfLines={2}>{movie.title}</Text>
          <Text style={cc.meta}>{genre} · {year}</Text>
          <View style={cc.row}>
            <Ionicons name="star" size={11} color="#F5C518" />
            <Text style={cc.rating}>{movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}</Text>
          </View>
        </View>
        {showAdd && (
          <TouchableOpacity onPress={() => onAdd && onAdd(movie)} style={cc.addBtn}>
            <Ionicons name="add" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={cc.card} onPress={onPress} activeOpacity={0.85}>
      <Image source={{ uri: poster }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <View style={cc.overlay} />
      <View style={cc.badge}>
        <Ionicons name="star" size={10} color="#F5C518" />
        <Text style={cc.badgeText}>{movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}</Text>
      </View>
      {showAdd && (
        <TouchableOpacity style={cc.addOverlay} onPress={() => onAdd && onAdd(movie)}>
          <Ionicons name="bookmark-outline" size={16} color="#fff" />
        </TouchableOpacity>
      )}
      <View style={cc.cardInfo}>
        <Text style={cc.genreText}>{genre}</Text>
        <Text style={cc.cardTitle} numberOfLines={2}>{movie.title}</Text>
        <Text style={cc.yearText}>{year}</Text>
      </View>
    </TouchableOpacity>
  );
}

const cc = StyleSheet.create({
  card: { width:140, height:210, borderRadius:12, overflow:"hidden", marginRight:12, backgroundColor:"#1a1a1a" },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor:"rgba(0,0,0,0.4)" },
  badge: { position:"absolute", top:8, left:8, backgroundColor:"rgba(0,0,0,0.7)", borderRadius:20,
    flexDirection:"row", alignItems:"center", paddingHorizontal:7, paddingVertical:3, gap:3 },
  badgeText: { color:"#fff", fontSize:11, fontWeight:"700" },
  addOverlay: { position:"absolute", top:8, right:8, backgroundColor:"rgba(0,0,0,0.6)", borderRadius:20, padding:6 },
  cardInfo: { position:"absolute", bottom:0, left:0, right:0, padding:10 },
  genreText: { fontSize:10, color:"rgba(255,255,255,0.5)", textTransform:"uppercase", letterSpacing:0.5 },
  cardTitle: { fontSize:13, fontWeight:"700", color:"#fff", marginTop:2 },
  yearText: { fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:2 },
  wrap: { flexDirection:"row", alignItems:"center", backgroundColor:"#1a1a1a", borderRadius:12,
    marginBottom:10, overflow:"hidden", borderWidth:0.5, borderColor:"#2a2a2a" },
  img: { width:70, height:100 },
  info: { flex:1, padding:12 },
  title: { fontSize:14, fontWeight:"700", color:"#fff" },
  meta: { fontSize:12, color:"#666", marginTop:3 },
  row: { flexDirection:"row", alignItems:"center", gap:3, marginTop:6 },
  rating: { fontSize:12, fontWeight:"700", color:"#fff" },
  addBtn: { width:44, height:100, backgroundColor:"#2a2a2a", justifyContent:"center", alignItems:"center" },
});

// ============================================================
//  LOGIN SCREEN
// ============================================================

function LoginScreen({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lEmail, setLEmail] = useState("");
  const [lPass, setLPass] = useState("");
  const [rName, setRName] = useState("");
  const [rEmail, setREmail] = useState("");
  const [rPass, setRPass] = useState("");
  const [rConfirm, setRConfirm] = useState("");

  async function handleRegister() {
    if (!rName.trim() || !rEmail.trim() || !rPass || !rConfirm)
      return Alert.alert("Missing fields", "Please fill in all fields.");
    if (rPass !== rConfirm)
      return Alert.alert("Mismatch", "Passwords don't match.");
    if (rPass.length < 6)
      return Alert.alert("Weak password", "Minimum 6 characters.");
    setLoading(true);
    const user = { name: rName.trim(), email: rEmail.trim().toLowerCase(), password: rPass, joined: new Date().getFullYear() };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    setLoading(false);
    onLogin(user);
  }

  async function handleLogin() {
    if (!lEmail.trim() || !lPass)
      return Alert.alert("Missing fields", "Enter email and password.");
    setLoading(true);
    const json = await AsyncStorage.getItem(USER_KEY);
    setLoading(false);
    if (!json) return Alert.alert("No account", "Please register first.");
    const user = JSON.parse(json);
    if (user.email !== lEmail.trim().toLowerCase() || user.password !== lPass)
      return Alert.alert("Wrong credentials", "Email or password is incorrect.");
    onLogin(user);
  }

  const Field = ({ icon, placeholder, value, onChange, secure, keyboard }) => (
    <View style={ls.field}>
      <Ionicons name={icon} size={16} color="#555" style={{ marginRight:10 }} />
      <TextInput style={ls.input} placeholder={placeholder} placeholderTextColor="#555"
        value={value} onChangeText={onChange} secureTextEntry={secure}
        keyboardType={keyboard || "default"} autoCapitalize="none" autoCorrect={false} />
      {secure !== undefined && (
        <TouchableOpacity onPress={() => setShowPw(!showPw)}>
          <Ionicons name={showPw ? "eye-off-outline" : "eye-outline"} size={16} color="#555" />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={ls.bg} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0f0f" />
      <ScrollView contentContainerStyle={ls.scroll} keyboardShouldPersistTaps="handled">
        <View style={ls.logoArea}>
          <View style={ls.logoIcon}><Ionicons name="film" size={32} color="#0f0f0f" /></View>
          <Text style={ls.appName}>CineSnap</Text>
          <Text style={ls.tagline}>Your personal movie guide</Text>
        </View>
        <View style={ls.card}>
          <View style={ls.tabRow}>
            {["login","register"].map(t => (
              <TouchableOpacity key={t} style={[ls.tabBtn, tab===t && ls.tabActive]} onPress={() => setTab(t)}>
                <Text style={[ls.tabText, tab===t && ls.tabTextActive]}>{t === "login" ? "Sign In" : "Register"}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={ls.form}>
            {tab === "login" ? (
              <>
                <Text style={ls.formTitle}>Welcome back</Text>
                <Field icon="mail-outline" placeholder="Email" value={lEmail} onChange={setLEmail} keyboard="email-address" />
                <Field icon="lock-closed-outline" placeholder="Password" value={lPass} onChange={setLPass} secure={!showPw} />
              </>
            ) : (
              <>
                <Text style={ls.formTitle}>Create account</Text>
                <Field icon="person-outline" placeholder="Full name" value={rName} onChange={setRName} />
                <Field icon="mail-outline" placeholder="Email" value={rEmail} onChange={setREmail} keyboard="email-address" />
                <Field icon="lock-closed-outline" placeholder="Password (min 6)" value={rPass} onChange={setRPass} secure={!showPw} />
                <Field icon="lock-closed-outline" placeholder="Confirm password" value={rConfirm} onChange={setRConfirm} secure={!showPw} />
              </>
            )}
            <TouchableOpacity style={[ls.btn, loading && { opacity:0.6 }]}
              onPress={tab === "login" ? handleLogin : handleRegister} disabled={loading}>
              <Text style={ls.btnText}>{loading ? "Please wait…" : tab === "login" ? "Sign In" : "Create Account"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const ls = StyleSheet.create({
  bg: { flex:1, backgroundColor:"#0f0f0f" },
  scroll: { flexGrow:1, paddingHorizontal:24, paddingBottom:40 },
  logoArea: { alignItems:"center", paddingTop:48, paddingBottom:36 },
  logoIcon: { width:72, height:72, borderRadius:20, backgroundColor:"#fff", justifyContent:"center", alignItems:"center", marginBottom:16 },
  appName: { fontSize:28, fontWeight:"800", color:"#fff", letterSpacing:-0.5 },
  tagline: { fontSize:14, color:"#555", marginTop:4 },
  card: { backgroundColor:"#1a1a1a", borderRadius:20, padding:22, borderWidth:0.5, borderColor:"#2a2a2a" },
  tabRow: { flexDirection:"row", backgroundColor:"#111", borderRadius:10, padding:3, marginBottom:22 },
  tabBtn: { flex:1, paddingVertical:9, borderRadius:8, alignItems:"center" },
  tabActive: { backgroundColor:"#fff" },
  tabText: { fontSize:14, fontWeight:"600", color:"#555" },
  tabTextActive: { color:"#111" },
  form: { gap:12 },
  formTitle: { fontSize:18, fontWeight:"700", color:"#fff", marginBottom:4 },
  field: { flexDirection:"row", alignItems:"center", backgroundColor:"#111", borderRadius:10,
    borderWidth:0.5, borderColor:"#2a2a2a", paddingHorizontal:14, height:48 },
  input: { flex:1, fontSize:14, color:"#fff" },
  btn: { backgroundColor:"#fff", borderRadius:12, height:50, justifyContent:"center", alignItems:"center", marginTop:4 },
  btnText: { color:"#111", fontSize:15, fontWeight:"700" },
});

// ============================================================
//  HOME SCREEN
// ============================================================

function HomeScreen({ navigation, user }) {
  const [trending, setTrending] = useState([]);
  const [nowPlaying, setNowPlaying] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const [t, n] = await Promise.all([fetchTrending(), fetchNowPlaying()]);
    setTrending(t.data);
    setNowPlaying(n.data);
    setLoading(false);
  }

  async function handleAdd(movie) {
    try {
      const json = await AsyncStorage.getItem(LIST_KEY);
      const list = json ? JSON.parse(json) : [];
      if (list.some(m => m.id === movie.id)) return Alert.alert("Note", "Already in watchlist");
      await AsyncStorage.setItem(LIST_KEY, JSON.stringify([...list, { ...movie, addedAt: new Date().toISOString() }]));
      Alert.alert("Added!", `${movie.title} added to watchlist.`);
    } catch (e) { Alert.alert("Error", "Could not save."); }
  }

  if (loading) {
    return <View style={hs.centered}><ActivityIndicator color="#fff" size="large" /></View>;
  }

  const first = user && user.name ? user.name.split(" ")[0] : "there";

  return (
    <SafeAreaView style={hs.container} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0f0f" />
      <ScrollView showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor="#fff" />}>
        <View style={hs.header}>
          <View>
            <Text style={hs.greeting}>Hello, {first}</Text>
            <Text style={hs.title}>What to watch?</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate("Search")}>
            <Ionicons name="search-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={hs.section}>
          <Text style={hs.sectionTitle}>Trending this week</Text>
          <FlatList data={trending} keyExtractor={i => i.id} horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal:20, paddingVertical:4 }}
            renderItem={({ item }) => (
              <MovieCard movie={item} onPress={() => navigation.navigate("MovieDetails", { movie: item })} onAdd={handleAdd} />
            )} />
        </View>
        <View style={hs.section}>
          <Text style={hs.sectionTitle}>Now playing</Text>
          <View style={{ paddingHorizontal:20 }}>
            {nowPlaying.map(movie => (
              <MovieCard key={movie.id} movie={movie} compact
                onPress={() => navigation.navigate("MovieDetails", { movie })} onAdd={handleAdd} />
            ))}
          </View>
        </View>
        <View style={{ height:24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const hs = StyleSheet.create({
  container: { flex:1, backgroundColor:"#0f0f0f" },
  centered: { flex:1, justifyContent:"center", alignItems:"center", backgroundColor:"#0f0f0f" },
  header: { flexDirection:"row", justifyContent:"space-between", alignItems:"center",
    paddingHorizontal:20, paddingTop:16, paddingBottom:20 },
  greeting: { fontSize:13, color:"#555" },
  title: { fontSize:24, fontWeight:"800", color:"#fff", marginTop:2 },
  section: { marginBottom:28 },
  sectionTitle: { fontSize:16, fontWeight:"700", color:"#fff", paddingHorizontal:20, marginBottom:14 },
});

// ============================================================
//  SEARCH SCREEN
// ============================================================

function SearchScreen({ navigation }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const timer = useRef(null);
  const QUICK = ["Action","Comedy","Horror","Sci-Fi","Drama","Thriller"];

  function onChange(text) {
    setQuery(text);
    if (timer.current) clearTimeout(timer.current);
    if (text.trim().length < 2) { setResults([]); setSearched(false); return; }
    timer.current = setTimeout(() => doSearch(text), 500);
  }

  async function doSearch(q) {
    Keyboard.dismiss();
    setLoading(true); setSearched(true);
    const r = await searchMovies(q);
    setResults(r.data);
    setLoading(false);
  }

  async function handleAdd(movie) {
    try {
      const json = await AsyncStorage.getItem(LIST_KEY);
      const list = json ? JSON.parse(json) : [];
      if (list.some(m => m.id === movie.id)) return Alert.alert("Note", "Already in watchlist");
      await AsyncStorage.setItem(LIST_KEY, JSON.stringify([...list, { ...movie, addedAt: new Date().toISOString() }]));
      Alert.alert("Added!", `${movie.title} added to watchlist.`);
    } catch (e) { Alert.alert("Error", "Could not save."); }
  }

  return (
    <SafeAreaView style={ss.container} edges={["top"]}>
      <View style={ss.header}><Text style={ss.title}>Search</Text></View>
      <View style={ss.bar}>
        <Ionicons name="search-outline" size={18} color="#555" style={{ marginRight:10 }} />
        <TextInput style={ss.input} value={query} onChangeText={onChange} placeholder="Movies, genres…"
          placeholderTextColor="#555" returnKeyType="search"
          onSubmitEditing={() => query.trim() && doSearch(query)} autoCorrect={false} />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(""); setResults([]); setSearched(false); }}>
            <Ionicons name="close-circle" size={18} color="#555" />
          </TouchableOpacity>
        )}
      </View>
      {loading && <View style={ss.center}><ActivityIndicator color="#fff" /></View>}
      {!loading && !searched && (
        <View style={ss.suggestions}>
          <Text style={ss.suggestLabel}>Browse by genre</Text>
          <View style={ss.pills}>
            {QUICK.map(g => (
              <TouchableOpacity key={g} style={ss.pill} onPress={() => { setQuery(g); doSearch(g); }}>
                <Text style={ss.pillText}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
      {!loading && searched && (
        <FlatList data={results} keyExtractor={i => i.id} contentContainerStyle={ss.list}
          showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
          ListHeaderComponent={results.length > 0 ? <Text style={ss.count}>{results.length} results for "{query}"</Text> : null}
          ListEmptyComponent={<View style={ss.center}><Ionicons name="film-outline" size={48} color="#2a2a2a" /><Text style={ss.emptyText}>No results found</Text></View>}
          renderItem={({ item }) => (
            <MovieCard movie={item} compact onPress={() => navigation.navigate("MovieDetails", { movie: item })} onAdd={handleAdd} />
          )} />
      )}
    </SafeAreaView>
  );
}

const ss = StyleSheet.create({
  container: { flex:1, backgroundColor:"#0f0f0f" },
  header: { paddingHorizontal:20, paddingTop:16, paddingBottom:12 },
  title: { fontSize:24, fontWeight:"800", color:"#fff" },
  bar: { flexDirection:"row", alignItems:"center", backgroundColor:"#1a1a1a", marginHorizontal:20,
    borderRadius:12, paddingHorizontal:14, height:46, borderWidth:0.5, borderColor:"#2a2a2a" },
  input: { flex:1, fontSize:14, color:"#fff" },
  center: { alignItems:"center", paddingTop:60, gap:12 },
  emptyText: { color:"#555", fontSize:14 },
  suggestions: { paddingHorizontal:20, paddingTop:24 },
  suggestLabel: { fontSize:13, color:"#555", marginBottom:12 },
  pills: { flexDirection:"row", flexWrap:"wrap", gap:8 },
  pill: { backgroundColor:"#1a1a1a", borderRadius:20, paddingHorizontal:16, paddingVertical:8,
    borderWidth:0.5, borderColor:"#2a2a2a" },
  pillText: { color:"#fff", fontSize:13, fontWeight:"600" },
  list: { paddingHorizontal:20, paddingTop:12, paddingBottom:24 },
  count: { fontSize:12, color:"#555", marginBottom:12 },
});

// ============================================================
//  WATCHLIST SCREEN
// ============================================================

function WatchlistScreen({ navigation }) {
  const focused = useIsFocused();
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (focused) loadList(); }, [focused]);

  async function loadList() {
    setLoading(true);
    try {
      const json = await AsyncStorage.getItem(LIST_KEY);
      setWatchlist(json ? JSON.parse(json) : []);
    } catch (e) { console.warn(e); }
    setLoading(false);
  }

  async function removeItem(movieId) {
    const updated = watchlist.filter(m => m.id !== movieId);
    await AsyncStorage.setItem(LIST_KEY, JSON.stringify(updated));
    setWatchlist(updated);
  }

  async function clearAll() {
    await AsyncStorage.removeItem(LIST_KEY);
    setWatchlist([]);
  }

  function confirmRemove(movie) {
    Alert.alert("Remove", `Remove "${movie.title}"?`, [
      { text:"Cancel", style:"cancel" },
      { text:"Remove", style:"destructive", onPress: () => removeItem(movie.id) },
    ]);
  }

  function confirmClear() {
    Alert.alert("Clear all", "Remove all movies?", [
      { text:"Cancel", style:"cancel" },
      { text:"Clear", style:"destructive", onPress: clearAll },
    ]);
  }

  function formatDate(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" });
  }

  if (loading) {
    return <View style={ws.center}><ActivityIndicator color="#fff" /></View>;
  }

  return (
    <SafeAreaView style={ws.container} edges={["top"]}>
      <View style={ws.header}>
        <View>
          <Text style={ws.title}>Watchlist</Text>
          <Text style={ws.sub}>{watchlist.length} movie{watchlist.length !== 1 ? "s" : ""}</Text>
        </View>
        {watchlist.length > 0 && (
          <TouchableOpacity style={ws.clearBtn} onPress={confirmClear}>
            <Ionicons name="trash-outline" size={14} color="#e55" />
            <Text style={ws.clearText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
      <FlatList data={watchlist} keyExtractor={i => i.id} contentContainerStyle={ws.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={ws.empty}>
            <Ionicons name="bookmark-outline" size={52} color="#2a2a2a" />
            <Text style={ws.emptyTitle}>Empty watchlist</Text>
            <Text style={ws.emptySub}>Add movies you want to watch later.</Text>
            <TouchableOpacity style={ws.browseBtn} onPress={() => navigation.navigate("Search")}>
              <Text style={ws.browseBtnText}>Browse Movies</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View>
            <View style={ws.dateRow}>
              <Ionicons name="time-outline" size={12} color="#444" />
              <Text style={ws.dateText}>Added {formatDate(item.addedAt)}</Text>
              <TouchableOpacity onPress={() => confirmRemove(item)} style={{ marginLeft:"auto" }}>
                <Ionicons name="close-circle-outline" size={18} color="#444" />
              </TouchableOpacity>
            </View>
            <MovieCard movie={item} compact showAdd={false}
              onPress={() => navigation.navigate("MovieDetails", { movie: item })} />
          </View>
        )} />
    </SafeAreaView>
  );
}

const ws = StyleSheet.create({
  container: { flex:1, backgroundColor:"#0f0f0f" },
  center: { flex:1, justifyContent:"center", alignItems:"center", backgroundColor:"#0f0f0f" },
  header: { flexDirection:"row", justifyContent:"space-between", alignItems:"flex-end",
    paddingHorizontal:20, paddingTop:16, paddingBottom:16 },
  title: { fontSize:24, fontWeight:"800", color:"#fff" },
  sub: { fontSize:12, color:"#555", marginTop:2 },
  clearBtn: { flexDirection:"row", alignItems:"center", gap:5, backgroundColor:"#1a1a1a",
    borderRadius:8, paddingHorizontal:12, paddingVertical:7, borderWidth:0.5, borderColor:"#2a2a2a" },
  clearText: { color:"#e55", fontSize:12, fontWeight:"700" },
  list: { paddingHorizontal:20, paddingBottom:24, flexGrow:1 },
  dateRow: { flexDirection:"row", alignItems:"center", gap:5, marginBottom:6 },
  dateText: { fontSize:11, color:"#444" },
  empty: { alignItems:"center", paddingTop:80, gap:8 },
  emptyTitle: { fontSize:18, fontWeight:"700", color:"#333", marginTop:12 },
  emptySub: { fontSize:13, color:"#444", textAlign:"center" },
  browseBtn: { marginTop:16, backgroundColor:"#fff", borderRadius:12, paddingHorizontal:24, paddingVertical:12 },
  browseBtnText: { color:"#111", fontWeight:"700", fontSize:14 },
});

// ============================================================
//  MOVIE DETAILS SCREEN
// ============================================================

function MovieDetailsScreen({ navigation, route }) {
  const { movie } = route.params;
  const [saving, setSaving] = useState(false);
  const year = movie.release_date ? movie.release_date.split("-")[0] : "";
  const genres = (movie.genre_ids || []).map(getGenre).join(" · ");
  const backdropUri = movie.backdrop_path || movie.poster_path || "https://via.placeholder.com/400x220/1a1a1a/555?text=?";

  async function handleAdd() {
    setSaving(true);
    try {
      const json = await AsyncStorage.getItem(LIST_KEY);
      const list = json ? JSON.parse(json) : [];
      if (list.some(m => m.id === movie.id)) {
        setSaving(false);
        return Alert.alert("Note", "Already in watchlist");
      }
      await AsyncStorage.setItem(LIST_KEY, JSON.stringify([...list, { ...movie, addedAt: new Date().toISOString() }]));
      Alert.alert("Added!", `${movie.title} added to watchlist.`);
    } catch (e) { Alert.alert("Error", "Could not save."); }
    setSaving(false);
  }

  return (
    <View style={ds.root}>
      <StatusBar barStyle="light-content" />
      <View style={ds.backdrop}>
        <Image source={{ uri: backdropUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        <View style={ds.backdropOverlay} />
        <SafeAreaView style={ds.controls} edges={["top"]}>
          <TouchableOpacity style={ds.iconBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={20} color="#fff" />
          </TouchableOpacity>
        </SafeAreaView>
      </View>
      <ScrollView style={ds.sheet} showsVerticalScrollIndicator={false}>
        <View style={ds.titleArea}>
          <View style={ds.ratingPill}>
            <Ionicons name="star" size={12} color="#F5C518" />
            <Text style={ds.ratingVal}>{movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}</Text>
          </View>
          <Text style={ds.movieTitle}>{movie.title}</Text>
          <Text style={ds.meta}>{year}{genres ? ` · ${genres}` : ""}</Text>
        </View>
        <View style={ds.actions}>
          <TouchableOpacity style={[ds.addBtn, saving && { opacity:0.6 }]} onPress={handleAdd} disabled={saving}>
            <Ionicons name="bookmark-outline" size={16} color="#111" />
            <Text style={ds.addBtnText}>{saving ? "Saving…" : "Add to Watchlist"}</Text>
          </TouchableOpacity>
        </View>
        <View style={ds.section}>
          <Text style={ds.sectionTitle}>Overview</Text>
          <Text style={ds.overview}>{movie.overview || "No overview available."}</Text>
        </View>
        <View style={ds.section}>
          <Text style={ds.sectionTitle}>Details</Text>
          <View style={ds.grid}>
            {[
              { label:"Release", value: movie.release_date || "—" },
              { label:"Rating", value: movie.vote_average ? `${movie.vote_average.toFixed(1)} / 10` : "N/A" },
              { label:"Genre", value: genres || "—" },
              { label:"Language", value:"English" },
            ].map(d => (
              <View key={d.label} style={ds.gridItem}>
                <Text style={ds.gridLabel}>{d.label}</Text>
                <Text style={ds.gridValue}>{d.value}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={{ height:40 }} />
      </ScrollView>
    </View>
  );
}

const ds = StyleSheet.create({
  root: { flex:1, backgroundColor:"#0f0f0f" },
  backdrop: { height:260 },
  backdropOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor:"rgba(0,0,0,0.5)" },
  controls: { position:"absolute", top:0, left:0, right:0, paddingHorizontal:16 },
  iconBtn: { width:38, height:38, borderRadius:19, backgroundColor:"rgba(0,0,0,0.5)", justifyContent:"center", alignItems:"center" },
  sheet: { flex:1, paddingHorizontal:20 },
  titleArea: { paddingTop:20, marginBottom:20 },
  ratingPill: { flexDirection:"row", alignItems:"center", gap:4, backgroundColor:"#1a1a1a",
    borderRadius:20, paddingHorizontal:10, paddingVertical:4, alignSelf:"flex-start", marginBottom:10 },
  ratingVal: { color:"#fff", fontSize:12, fontWeight:"700" },
  movieTitle: { fontSize:26, fontWeight:"800", color:"#fff", lineHeight:32 },
  meta: { fontSize:13, color:"#555", marginTop:6 },
  actions: { marginBottom:24 },
  addBtn: { flexDirection:"row", alignItems:"center", gap:8, backgroundColor:"#fff",
    borderRadius:12, paddingVertical:13, justifyContent:"center" },
  addBtnText: { color:"#111", fontWeight:"700", fontSize:14 },
  section: { marginBottom:24 },
  sectionTitle: { fontSize:14, fontWeight:"700", color:"#fff", marginBottom:10 },
  overview: { fontSize:14, color:"#888", lineHeight:22 },
  grid: { flexDirection:"row", flexWrap:"wrap", gap:10 },
  gridItem: { backgroundColor:"#1a1a1a", borderRadius:10, padding:12, width:"47%", borderWidth:0.5, borderColor:"#2a2a2a" },
  gridLabel: { fontSize:11, color:"#555", marginBottom:4 },
  gridValue: { fontSize:13, fontWeight:"600", color:"#fff" },
});

// ============================================================
//  PROFILE SCREEN
// ============================================================

function ProfileScreen({ user, onLogout }) {
  const [notifs, setNotifs] = useState(true);
  const initials = (user && user.name ? user.name : "U").split(" ").map(w => w[0]).slice(0,2).join("").toUpperCase();
  const menu = [
    { icon:"heart-outline", label:"Favorites" },
    { icon:"card-outline", label:"Subscription" },
    { icon:"shield-checkmark-outline", label:"Privacy" },
    { icon:"help-circle-outline", label:"Help" },
  ];

  async function handleLogout() {
    Alert.alert("Sign out", "Are you sure?", [
      { text:"Cancel", style:"cancel" },
      { text:"Sign out", style:"destructive", onPress: async () => { await AsyncStorage.removeItem(USER_KEY); onLogout(); } },
    ]);
  }

  return (
    <SafeAreaView style={ps.container} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0f0f" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={ps.header}><Text style={ps.title}>Profile</Text></View>
        <View style={ps.avatarCard}>
          <View style={ps.avatar}><Text style={ps.initials}>{initials}</Text></View>
          <Text style={ps.name}>{user ? user.name : "User"}</Text>
          <Text style={ps.email}>{user ? user.email : ""}</Text>
          {user && user.joined && <Text style={ps.joined}>Member since {user.joined}</Text>}
        </View>
        <View style={ps.section}>
          <Text style={ps.sectionLabel}>Preferences</Text>
          <View style={ps.card}>
            <View style={ps.row}>
              <Ionicons name="notifications-outline" size={18} color="#fff" />
              <Text style={ps.rowLabel}>Notifications</Text>
              <Switch value={notifs} onValueChange={setNotifs}
                trackColor={{ false:"#2a2a2a", true:"#fff" }} thumbColor={notifs ? "#111" : "#555"} />
            </View>
          </View>
        </View>
        <View style={ps.section}>
          <Text style={ps.sectionLabel}>Account</Text>
          <View style={ps.card}>
            {menu.map((item, i) => (
              <TouchableOpacity key={item.label} style={[ps.row, i < menu.length-1 && ps.rowBorder]}
                onPress={() => Alert.alert(item.label, "Coming soon!")}>
                <Ionicons name={item.icon} size={18} color="#fff" />
                <Text style={ps.rowLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={14} color="#444" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={ps.section}>
          <TouchableOpacity style={ps.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={16} color="#e55" />
            <Text style={ps.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
        <Text style={ps.version}>CineSnap v1.0 · Powered by TMDB</Text>
        <View style={{ height:32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const ps = StyleSheet.create({
  container: { flex:1, backgroundColor:"#0f0f0f" },
  header: { paddingHorizontal:20, paddingTop:16, paddingBottom:12 },
  title: { fontSize:24, fontWeight:"800", color:"#fff" },
  avatarCard: { alignItems:"center", paddingVertical:28, marginHorizontal:20, backgroundColor:"#1a1a1a",
    borderRadius:16, marginBottom:20, borderWidth:0.5, borderColor:"#2a2a2a" },
  avatar: { width:72, height:72, borderRadius:36, backgroundColor:"#fff", justifyContent:"center", alignItems:"center", marginBottom:12 },
  initials: { fontSize:24, fontWeight:"800", color:"#111" },
  name: { fontSize:18, fontWeight:"700", color:"#fff" },
  email: { fontSize:13, color:"#555", marginTop:3 },
  joined: { fontSize:12, color:"#444", marginTop:3 },
  section: { marginHorizontal:20, marginBottom:16 },
  sectionLabel: { fontSize:11, color:"#555", fontWeight:"700", marginBottom:8, textTransform:"uppercase", letterSpacing:0.8 },
  card: { backgroundColor:"#1a1a1a", borderRadius:14, borderWidth:0.5, borderColor:"#2a2a2a", overflow:"hidden" },
  row: { flexDirection:"row", alignItems:"center", gap:12, paddingHorizontal:16, paddingVertical:14 },
  rowBorder: { borderBottomWidth:0.5, borderBottomColor:"#2a2a2a" },
  rowLabel: { flex:1, fontSize:14, color:"#fff", fontWeight:"500" },
  logoutBtn: { flexDirection:"row", alignItems:"center", justifyContent:"center", gap:8,
    backgroundColor:"#1a1a1a", borderRadius:14, paddingVertical:14, borderWidth:0.5, borderColor:"#2a2a2a" },
  logoutText: { color:"#e55", fontWeight:"700", fontSize:14 },
  version: { textAlign:"center", fontSize:11, color:"#333", marginTop:8 },
});

// ============================================================
//  NAVIGATION
// ============================================================

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TAB_ICONS = {
  Home:      ["film",     "film-outline"],
  Search:    ["search",   "search-outline"],
  Watchlist: ["bookmark", "bookmark-outline"],
  Profile:   ["person",   "person-outline"],
};

function Tabs({ user, onLogout }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#fff",
        tabBarInactiveTintColor: "#555",
        tabBarStyle: { backgroundColor:"#0f0f0f", borderTopColor:"#1f1f1f", height:64, paddingBottom:10, paddingTop:6 },
        tabBarLabelStyle: { fontSize:10, fontWeight:"600" },
        tabBarIcon: ({ focused, size }) => {
          const icons = TAB_ICONS[route.name];
          return <Ionicons name={focused ? icons[0] : icons[1]} size={size-2} color={focused ? "#fff" : "#555"} />;
        },
      })}>
      <Tab.Screen name="Home">{p => <HomeScreen {...p} user={user} />}</Tab.Screen>
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Watchlist" component={WatchlistScreen} />
      <Tab.Screen name="Profile">{p => <ProfileScreen {...p} user={user} onLogout={onLogout} />}</Tab.Screen>
    </Tab.Navigator>
  );
}

// ============================================================
//  ROOT APP
// ============================================================

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(USER_KEY)
      .then(j => { if (j) setUser(JSON.parse(j)); })
      .catch(e => console.warn(e))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <View style={{ flex:1, justifyContent:"center", alignItems:"center", backgroundColor:"#0f0f0f" }}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user ? (
        <Stack.Navigator screenOptions={{ headerShown:false }}>
          <Stack.Screen name="Login">{() => <LoginScreen onLogin={u => setUser(u)} />}</Stack.Screen>
        </Stack.Navigator>
      ) : (
        <Stack.Navigator screenOptions={{ headerShown:false }}>
          <Stack.Screen name="Main">{() => <Tabs user={user} onLogout={() => setUser(null)} />}</Stack.Screen>
          <Stack.Screen name="MovieDetails" component={MovieDetailsScreen} options={{ animation:"slide_from_right" }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
