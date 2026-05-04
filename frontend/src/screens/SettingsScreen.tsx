import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useAuthStore } from "@/store/authStore";

export default function SettingsScreen() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert("ログアウト", "ログアウトしますか？", [
      { text: "キャンセル" },
      { text: "ログアウト", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.full_name?.[0] ?? user?.email?.[0] ?? "U"}</Text>
        </View>
        <Text style={styles.name}>{user?.full_name ?? "ゲスト"}</Text>
        <Text style={styles.email}>{user?.email ?? ""}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>アカウント</Text>
        <SettingRow label="メールアドレス" value={user?.email ?? "-"} />
        <SettingRow label="表示言語" value="日本語" />
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>ログアウト</Text>
      </TouchableOpacity>
    </View>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  profileSection: { backgroundColor: "#2563EB", alignItems: "center", paddingVertical: 32 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#BFDBFE",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: "700", color: "#1D4ED8" },
  name: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginBottom: 4 },
  email: { fontSize: 13, color: "#BFDBFE" },
  section: { backgroundColor: "#FFFFFF", margin: 16, borderRadius: 12, overflow: "hidden" },
  sectionTitle: { fontSize: 12, color: "#94A3B8", fontWeight: "600", padding: 16, paddingBottom: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  rowLabel: { fontSize: 15, color: "#1E293B" },
  rowValue: { fontSize: 15, color: "#64748B" },
  logoutButton: {
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FCA5A5",
    paddingVertical: 14,
    alignItems: "center",
  },
  logoutText: { color: "#EF4444", fontWeight: "600", fontSize: 15 },
});
