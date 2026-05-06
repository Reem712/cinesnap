import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Switch,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ProfileScreen({ user, onLogout }) {
  const [notifs, setNotifs] = useState(true);

  const initials = (user && user.name ? user.name : "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function handleLogout() {
    Alert.alert("Sign out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem("@cinesnap_user");
          onLogout();
        },
      },
    ]);
  }

  const menu = [
    { icon: "heart-outline", label: "Favorites" },
    { icon: "card-outline", label: "Subscription" },
    { icon: "shield-checkmark-outline", label: "Privacy" },
    { icon: "help-circle-outline", label: "Help" },
  ];

  return (
    <SafeAreaView style={s.container} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0f0f" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <Text style={s.title}>Profile</Text>
        </View>

        {/* Avatar card */}
        <View style={s.avatarCard}>
          <View style={s.avatar}>
            <Text style={s.initials}>{initials}</Text>
          </View>
          <Text style={s.name}>{user ? user.name : "User"}</Text>
          <Text style={s.email}>{user ? user.email : ""}</Text>
          {user && user.joined && (
            <Text style={s.joined}>Member since {user.joined}</Text>
          )}
        </View>

        {/* Preferences */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>Preferences</Text>
          <View style={s.card}>
            <View style={s.row}>
              <Ionicons name="notifications-outline" size={18} color="#fff" />
              <Text style={s.rowLabel}>Notifications</Text>
              <Switch
                value={notifs}
                onValueChange={setNotifs}
                trackColor={{ false: "#2a2a2a", true: "#fff" }}
                thumbColor={notifs ? "#111" : "#555"}
              />
            </View>
          </View>
        </View>

        {/* Account menu */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>Account</Text>
          <View style={s.card}>
            {menu.map((item, i) => (
              <TouchableOpacity
                key={item.label}
                style={[s.row, i < menu.length - 1 && s.rowBorder]}
                onPress={() => Alert.alert(item.label, "Coming soon!")}
              >
                <Ionicons name={item.icon} size={18} color="#fff" />
                <Text style={s.rowLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={14} color="#444" />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Logout */}
        <View style={s.section}>
          <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={16} color="#e55" />
            <Text style={s.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={s.version}>CineSnap v1.0 · Powered by TMDB</Text>
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f0f" },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: "800", color: "#fff" },
  avatarCard: {
    alignItems: "center",
    paddingVertical: 28,
    marginHorizontal: 20,
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  initials: { fontSize: 24, fontWeight: "800", color: "#111" },
  name: { fontSize: 18, fontWeight: "700", color: "#fff" },
  email: { fontSize: 13, color: "#555", marginTop: 3 },
  joined: { fontSize: 12, color: "#444", marginTop: 3 },
  section: { marginHorizontal: 20, marginBottom: 16 },
  sectionLabel: {
    fontSize: 11,
    color: "#555",
    fontWeight: "700",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  card: {
    backgroundColor: "#1a1a1a",
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowBorder: { borderBottomWidth: 0.5, borderBottomColor: "#2a2a2a" },
  rowLabel: { flex: 1, fontSize: 14, color: "#fff", fontWeight: "500" },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#1a1a1a",
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  logoutText: { color: "#e55", fontWeight: "700", fontSize: 14 },
  version: { textAlign: "center", fontSize: 11, color: "#333", marginTop: 8 },
});
