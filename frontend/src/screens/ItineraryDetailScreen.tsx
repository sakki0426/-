import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Share,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { itineraryService } from "@/services/itineraryService";
import { CATEGORY_LABELS, TRANSPORT_MODE_LABELS } from "@/constants";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import type { ItineraryDay, ItinerarySpot } from "@/types";

export default function ItineraryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedDay, setSelectedDay] = useState(0);

  const { data: itinerary, isLoading } = useQuery({
    queryKey: ["itinerary", id],
    queryFn: () => itineraryService.get(id),
  });

  const { mutate: deleteItinerary } = useMutation({
    mutationFn: () => itineraryService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["itineraries"] });
      router.back();
    },
  });

  const { mutate: shareItinerary } = useMutation({
    mutationFn: () => itineraryService.share(id),
    onSuccess: async (result) => {
      await Share.share({ message: `旅程を共有します: ${result.share_token}` });
    },
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }
  if (!itinerary) return null;

  const currentDay = itinerary.days[selectedDay];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.title}>{itinerary.title}</Text>
          <Text style={styles.subtitle}>
            {itinerary.destination} ·{" "}
            {format(parseISO(itinerary.start_date), "M/d", { locale: ja })} 〜{" "}
            {format(parseISO(itinerary.end_date), "M/d", { locale: ja })}
          </Text>
          <Text style={styles.meta}>
            {TRANSPORT_MODE_LABELS[itinerary.transport_mode]}
            {itinerary.budget ? ` · 予算 ${itinerary.budget.toLocaleString()}円` : ""}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.actionButton} onPress={() => shareItinerary()}>
            <Text style={styles.actionButtonText}>共有</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonDanger]}
            onPress={() =>
              Alert.alert("削除確認", "この旅程を削除しますか？", [
                { text: "キャンセル" },
                { text: "削除", style: "destructive", onPress: () => deleteItinerary() },
              ])
            }
          >
            <Text style={[styles.actionButtonText, { color: "#EF4444" }]}>削除</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayTabs}>
        {itinerary.days.map((day, index) => (
          <TouchableOpacity
            key={day.id}
            style={[styles.dayTab, selectedDay === index && styles.dayTabActive]}
            onPress={() => setSelectedDay(index)}
          >
            <Text style={[styles.dayTabText, selectedDay === index && styles.dayTabTextActive]}>
              Day {day.day_number}
            </Text>
            <Text style={[styles.dayTabDate, selectedDay === index && styles.dayTabTextActive]}>
              {format(parseISO(day.date), "M/d", { locale: ja })}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {currentDay && (
        <ScrollView style={styles.spotList} contentContainerStyle={{ padding: 16, gap: 12 }}>
          {currentDay.spots.map((spot, index) => (
            <SpotCard key={spot.id} spot={spot} index={index} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function SpotCard({ spot, index }: { spot: ItinerarySpot; index: number }) {
  return (
    <View style={styles.spotCard}>
      <View style={styles.spotIndex}>
        <Text style={styles.spotIndexText}>{index + 1}</Text>
      </View>
      <View style={styles.spotContent}>
        <View style={styles.spotHeader}>
          <Text style={styles.spotName}>{spot.name}</Text>
          {spot.scheduled_time && (
            <Text style={styles.spotTime}>{spot.scheduled_time}</Text>
          )}
        </View>
        <Text style={styles.spotCategory}>{CATEGORY_LABELS[spot.category]}</Text>
        {spot.address && <Text style={styles.spotAddress}>📍 {spot.address}</Text>}
        <View style={styles.spotMeta}>
          {spot.visit_duration_minutes && (
            <Text style={styles.spotMetaText}>⏱ {spot.visit_duration_minutes}分</Text>
          )}
          {spot.estimated_cost && (
            <Text style={styles.spotMetaText}>💰 {spot.estimated_cost.toLocaleString()}円</Text>
          )}
        </View>
        {spot.notes && <Text style={styles.spotNotes}>{spot.notes}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    backgroundColor: "#2563EB",
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerInfo: { flex: 1 },
  title: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginBottom: 4 },
  subtitle: { fontSize: 14, color: "#BFDBFE", marginBottom: 2 },
  meta: { fontSize: 12, color: "#93C5FD" },
  headerActions: { gap: 8, justifyContent: "center" },
  actionButton: {
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  actionButtonDanger: { borderColor: "#FECACA" },
  actionButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  dayTabs: { backgroundColor: "#FFFFFF", borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
  dayTab: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  dayTabActive: { borderBottomColor: "#2563EB" },
  dayTabText: { fontSize: 13, fontWeight: "600", color: "#64748B" },
  dayTabDate: { fontSize: 11, color: "#94A3B8", marginTop: 2 },
  dayTabTextActive: { color: "#2563EB" },
  spotList: { flex: 1 },
  spotCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  spotIndex: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },
  spotIndexText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  spotContent: { flex: 1 },
  spotHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 2 },
  spotName: { fontSize: 15, fontWeight: "700", color: "#1E293B", flex: 1 },
  spotTime: { fontSize: 13, color: "#2563EB", fontWeight: "600" },
  spotCategory: { fontSize: 12, color: "#7C3AED", marginBottom: 4 },
  spotAddress: { fontSize: 12, color: "#64748B", marginBottom: 4 },
  spotMeta: { flexDirection: "row", gap: 12, marginBottom: 4 },
  spotMetaText: { fontSize: 12, color: "#059669" },
  spotNotes: { fontSize: 12, color: "#94A3B8", fontStyle: "italic" },
});
