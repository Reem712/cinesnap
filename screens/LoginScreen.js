import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_KEY = "@cinesnap_user";

export default function LoginScreen({ onLogin }) {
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
    if (!rName.trim() || !rEmail.trim() || !rPass || !rConfirm) {
      return Alert.alert("Missing fields", "Please fill in all fields.");
    }
    if (rPass !== rConfirm) {
      return Alert.alert("Mismatch", "Passwords don't match.");
    }
    if (rPass.length < 6) {
      return Alert.alert("Weak password", "Minimum 6 characters.");
    }
    setLoading(true);
    const user = {
      name: rName.trim(),
      email: rEmail.trim().toLowerCase(),
      password: rPass,
      joined: new Date().getFullYear(),
    };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    setLoading(false);
    onLogin(user);
  }

  async function handleLogin() {
    if (!lEmail.trim() || !lPass) {
      return Alert.alert("Missing fields", "Enter email and password.");
    }
    setLoading(true);
    const json = await AsyncStorage.getItem(USER_KEY);
    setLoading(false);
    if (!json) return Alert.alert("No account", "Please register first.");
    const user = JSON.parse(json);
    if (
      user.email !== lEmail.trim().toLowerCase() ||
      user.password !== lPass
    ) {
      return Alert.alert("Wrong credentials", "Email or password is incorrect.");
    }
    onLogin(user);
  }

  function Field({ icon, placeholder, value, onChange, secure, keyboard }) {
    return (
      <View style={s.field}>
        <Ionicons name={icon} size={16} color="#555" style={{ marginRight: 10 }} />
        <TextInput
          style={s.input}
          placeholder={placeholder}
          placeholderTextColor="#555"
          value={value}
          onChangeText={onChange}
          secureTextEntry={secure}
          keyboardType={keyboard || "default"}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {secure !== undefined && (
          <TouchableOpacity onPress={() => setShowPw(!showPw)}>
            <Ionicons
              name={showPw ? "eye-off-outline" : "eye-outline"}
              size={16}
              color="#555"
            />
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView style={s.bg} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0f0f" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <View style={s.logoArea}>
            <View style={s.logoIcon}>
              <Ionicons name="film" size={32} color="#0f0f0f" />
            </View>
            <Text style={s.appName}>CineSnap</Text>
            <Text style={s.tagline}>Your personal movie guide</Text>
          </View>

          {/* Card */}
          <View style={s.card}>
            {/* Tab switcher */}
            <View style={s.tabRow}>
              {["login", "register"].map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[s.tabBtn, tab === t && s.tabActive]}
                  onPress={() => setTab(t)}
                >
                  <Text style={[s.tabText, tab === t && s.tabTextActive]}>
                    {t === "login" ? "Sign In" : "Register"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={s.form}>
              {tab === "login" ? (
                <>
                  <Text style={s.formTitle}>Welcome back</Text>
                  <Field
                    icon="mail-outline"
                    placeholder="Email"
                    value={lEmail}
                    onChange={setLEmail}
                    keyboard="email-address"
                  />
                  <Field
                    icon="lock-closed-outline"
                    placeholder="Password"
                    value={lPass}
                    onChange={setLPass}
                    secure={!showPw}
                  />
                </>
              ) : (
                <>
                  <Text style={s.formTitle}>Create account</Text>
                  <Field
                    icon="person-outline"
                    placeholder="Full name"
                    value={rName}
                    onChange={setRName}
                  />
                  <Field
                    icon="mail-outline"
                    placeholder="Email"
                    value={rEmail}
                    onChange={setREmail}
                    keyboard="email-address"
                  />
                  <Field
                    icon="lock-closed-outline"
                    placeholder="Password (min 6 chars)"
                    value={rPass}
                    onChange={setRPass}
                    secure={!showPw}
                  />
                  <Field
                    icon="lock-closed-outline"
                    placeholder="Confirm password"
                    value={rConfirm}
                    onChange={setRConfirm}
                    secure={!showPw}
                  />
                </>
              )}

              <TouchableOpacity
                style={[s.btn, loading && { opacity: 0.6 }]}
                onPress={tab === "login" ? handleLogin : handleRegister}
                disabled={loading}
              >
                <Text style={s.btnText}>
                  {loading
                    ? "Please wait…"
                    : tab === "login"
                    ? "Sign In"
                    : "Create Account"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1, backgroundColor: "#0f0f0f" },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  logoArea: { alignItems: "center", paddingTop: 48, paddingBottom: 36 },
  logoIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  appName: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
  },
  tagline: { fontSize: 14, color: "#555", marginTop: 4 },
  card: {
    backgroundColor: "#1a1a1a",
    borderRadius: 20,
    padding: 22,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: "#111",
    borderRadius: 10,
    padding: 3,
    marginBottom: 22,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: "center",
  },
  tabActive: { backgroundColor: "#fff" },
  tabText: { fontSize: 14, fontWeight: "600", color: "#555" },
  tabTextActive: { color: "#111" },
  form: { gap: 12 },
  formTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 4,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    paddingHorizontal: 14,
    height: 48,
  },
  input: { flex: 1, fontSize: 14, color: "#fff" },
  btn: {
    backgroundColor: "#fff",
    borderRadius: 12,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,
  },
  btnText: { color: "#111", fontSize: 15, fontWeight: "700" },
});
