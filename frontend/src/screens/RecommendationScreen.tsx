import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { recommendationService } from "@/services/recommendationService";
import { RECOMMENDATION_CATEGORIES } from "@/constants";
import type { RecommendationItem, RecommendationCategory } from "@/types";

export default function RecommendationScreen() {
  const [destination, setDestination] = useState("");
  const [category, setCategory] = useState<RecommendationCategory>("tourism");
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!destination.trim()) return;
    setLoading(true);
    setError("");
    try {
      const result = await recommendationService.get({ destination, category });
      setItems(result.items);
    } catch {
      setError("レコメンドの取得に失敗しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <TextInput
          style={styles.input}
          placeholder="目的地を入力（例: 京都）"
          value={destination}
          onChangeText={setDestination}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
          {RECOMMENDATION_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[styles.categoryChip, category === cat.key && styles.categoryChipActive]}
              onPress={() => setCategory(cat.key)}
            >
              <Text style={[styles.categoryChipText, category === cat.key && styles.categoryChipTextActive]}>
                {cat.icon} {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.searchButtonText}>AIレコメンドを取得</Text>
          )}
        </TouchableOpacity>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>

      <FlatList
        data={items}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item }) => <RecommendationCard item={item} />}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

function RecommendationCard({ item }: { item: RecommendationItem }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardName}>{item.name}</Text>
        {item.rating && <Text style={styles.cardRating}>★ {item.rating.toFixed(1)}</Text>}
      </View>
      <Text style={styles.cardDescription}>{item.description}</Text>
      <Text style={styles.cardReason}>💡 {item.reason}</Text>
      {item.address && <Text style={styles.cardAddress}>📍 {item.address}</Text>}
      {item.estimated_cost && (
        <Text style={styles.cardCost}>💰 約 {item.estimated_cost.toLocaleString()}円</Text>
      )}
      <View style={styles.tagRow}>
        {item.tags.map((tag) => (
          <View key={tag} style={styles.tag}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  searchSection: { backgroundColor: "#FFFFFF", padding: 16, gap: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: "#1E293B",
  },
  categoryRow: { flexDirection: "row", marginVertical: 4 },
  categoryChip: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginRight: 8,
    backgroundColor: "#F8FAFC",
  },
  categoryChipActive: { backgroundColor: "#2563EB", borderColor: "#2563EB" },
  categoryChipText: { fontSize: 13, color: "#64748B", fontWeight: "500" },
  categoryChipTextActive: { color: "#FFFFFF" },
  searchButton: {
    backgroundColor: "#2563EB",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  searchButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
  errorText: { color: "#EF4444", fontSize: 13, textAlign: "center" },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  cardName: { fontSize: 16, fontWeight: "700", color: "#1E293B", flex: 1 },
  cardRating: { fontSize: 14, color: "#F59E0B", fontWeight: "600" },
  cardDescription: { fontSize: 13, color: "#475569", marginBottom: 8, lineHeight: 18 },
  cardReason: { fontSize: 13, color: "#7C3AED", marginBottom: 4 },
  cardAddress: { fontSize: 12, color: "#64748B", marginBottom: 2 },
  cardCost: { fontSize: 12, color: "#059669", marginBottom: 8 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  tag: { backgroundColor: "#F1F5F9", borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontSize: 11, color: "#64748B" },
});
