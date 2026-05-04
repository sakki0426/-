import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { itineraryService } from "@/services/itineraryService";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import type { ItineraryListItem } from "@/types";

export default function HomeScreen() {
  const router = useRouter();
  const { data: itineraries, isLoading } = useQuery({
    queryKey: ["itineraries"],
    queryFn: itineraryService.list,
  });

  const renderItem = ({ item }: { item: ItineraryListItem }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/itinerary/${item.id}`)}
    >
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardDestination}>{item.destination}</Text>
      <Text style={styles.cardDate}>
        {format(parseISO(item.start_date), "M月d日", { locale: ja })} 〜{" "}
        {format(parseISO(item.end_date), "M月d日", { locale: ja })}
      </Text>
      {item.is_shared && <Text style={styles.sharedBadge}>共有中</Text>}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>マイ旅程</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push("/itinerary/create")}
        >
          <Text style={styles.createButtonText}>+ 新規作成</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator style={styles.loader} size="large" color="#2563EB" />
      ) : (
        <FlatList
          data={itineraries}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>旅程がまだありません</Text>
              <Text style={styles.emptySubText}>
                「+ 新規作成」から旅程を作成してみましょう
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#1E293B" },
  createButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createButtonText: { color: "#FFFFFF", fontWeight: "600", fontSize: 14 },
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
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#1E293B", marginBottom: 4 },
  cardDestination: { fontSize: 14, color: "#64748B", marginBottom: 4 },
  cardDate: { fontSize: 13, color: "#94A3B8" },
  sharedBadge: {
    marginTop: 8,
    alignSelf: "flex-start",
    backgroundColor: "#DBEAFE",
    color: "#1D4ED8",
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  loader: { flex: 1, justifyContent: "center" },
  emptyContainer: { alignItems: "center", paddingTop: 80 },
  emptyText: { fontSize: 16, fontWeight: "600", color: "#64748B" },
  emptySubText: { fontSize: 14, color: "#94A3B8", marginTop: 8, textAlign: "center" },
});
