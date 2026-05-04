import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { itineraryService } from "@/services/itineraryService";
import { TRANSPORT_MODE_LABELS } from "@/constants";
import type { TransportMode } from "@/types";

const TRANSPORT_MODES: TransportMode[] = ["transit", "walking", "driving", "bus"];

export default function ItineraryCreateScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [destination, setDestination] = useState("");
  const [places, setPlaces] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("");
  const [transportMode, setTransportMode] = useState<TransportMode>("transit");
  const [dailyStart, setDailyStart] = useState("09:00");
  const [dailyEnd, setDailyEnd] = useState("21:00");

  const { mutate: generate, isPending } = useMutation({
    mutationFn: itineraryService.generate,
    onSuccess: (itinerary) => {
      queryClient.invalidateQueries({ queryKey: ["itineraries"] });
      router.replace(`/itinerary/${itinerary.id}`);
    },
    onError: () => {
      Alert.alert("エラー", "旅程の生成に失敗しました。もう一度お試しください。");
    },
  });

  const handleGenerate = () => {
    if (!destination || !startDate || !endDate) {
      Alert.alert("入力エラー", "目的地・出発日・帰着日は必須です。");
      return;
    }
    generate({
      destination,
      places: places.split(/[,、\n]/).map((p) => p.trim()).filter(Boolean),
      start_date: startDate,
      end_date: endDate,
      budget: budget ? parseInt(budget, 10) : undefined,
      transport_mode: transportMode,
      daily_start_time: dailyStart,
      daily_end_time: dailyEnd,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>目的地・日程</Text>

      <Field label="目的地 *">
        <TextInput
          style={styles.input}
          placeholder="例: 京都"
          value={destination}
          onChangeText={setDestination}
        />
      </Field>

      <Field label="行きたい場所（カンマ区切り）">
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="例: 金閣寺, 嵐山, 伏見稲荷"
          value={places}
          onChangeText={setPlaces}
          multiline
          numberOfLines={3}
        />
      </Field>

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Field label="出発日 * (YYYY-MM-DD)">
            <TextInput
              style={styles.input}
              placeholder="2025-03-01"
              value={startDate}
              onChangeText={setStartDate}
            />
          </Field>
        </View>
        <View style={styles.halfField}>
          <Field label="帰着日 * (YYYY-MM-DD)">
            <TextInput
              style={styles.input}
              placeholder="2025-03-03"
              value={endDate}
              onChangeText={setEndDate}
            />
          </Field>
        </View>
      </View>

      <Text style={styles.sectionTitle}>移動手段</Text>
      <View style={styles.chipRow}>
        {TRANSPORT_MODES.map((mode) => (
          <TouchableOpacity
            key={mode}
            style={[styles.chip, transportMode === mode && styles.chipActive]}
            onPress={() => setTransportMode(mode)}
          >
            <Text style={[styles.chipText, transportMode === mode && styles.chipTextActive]}>
              {TRANSPORT_MODE_LABELS[mode]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>行動時間・予算</Text>

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Field label="開始時間">
            <TextInput style={styles.input} value={dailyStart} onChangeText={setDailyStart} />
          </Field>
        </View>
        <View style={styles.halfField}>
          <Field label="終了時間">
            <TextInput style={styles.input} value={dailyEnd} onChangeText={setDailyEnd} />
          </Field>
        </View>
      </View>

      <Field label="予算（円）">
        <TextInput
          style={styles.input}
          placeholder="例: 50000"
          value={budget}
          onChangeText={setBudget}
          keyboardType="numeric"
        />
      </Field>

      <TouchableOpacity
        style={[styles.generateButton, isPending && styles.generateButtonDisabled]}
        onPress={handleGenerate}
        disabled={isPending}
      >
        {isPending ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={styles.generateButtonText}> AI旅程を生成中...</Text>
          </View>
        ) : (
          <Text style={styles.generateButtonText}>✨ AI旅程を自動生成</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#1E293B", marginTop: 16, marginBottom: 8 },
  label: { fontSize: 13, color: "#64748B", marginBottom: 4, fontWeight: "500" },
  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#1E293B",
    backgroundColor: "#FFFFFF",
  },
  textArea: { height: 80, textAlignVertical: "top" },
  row: { flexDirection: "row", gap: 12 },
  halfField: { flex: 1 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  chip: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#F8FAFC",
  },
  chipActive: { backgroundColor: "#2563EB", borderColor: "#2563EB" },
  chipText: { fontSize: 13, color: "#64748B", fontWeight: "500" },
  chipTextActive: { color: "#FFFFFF" },
  generateButton: {
    backgroundColor: "#2563EB",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 24,
  },
  generateButtonDisabled: { opacity: 0.7 },
  generateButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
  loadingRow: { flexDirection: "row", alignItems: "center" },
});
