import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";
import { mapsService } from "@/services/mapsService";
import { CATEGORY_LABELS } from "@/constants";
import type { SpotSearchResult } from "@/types";

export default function MapScreen() {
  const [query, setQuery] = useState("");
  const [spots, setSpots] = useState<SpotSearchResult[]>([]);
  const [selectedSpot, setSelectedSpot] = useState<SpotSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [region, setRegion] = useState({
    latitude: 35.6812,
    longitude: 139.7671,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      const location = await Location.getCurrentPositionAsync({});
      setRegion((prev) => ({
        ...prev,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      }));
    })();
  }, []);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const results = await mapsService.searchSpots({
        query,
        latitude: region.latitude,
        longitude: region.longitude,
      });
      setSpots(results);
      if (results.length > 0) {
        setRegion((prev) => ({
          ...prev,
          latitude: results[0].latitude,
          longitude: results[0].longitude,
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={region}
        showsUserLocation
        showsMyLocationButton
      >
        {spots.map((spot) => (
          <Marker
            key={spot.place_id}
            coordinate={{ latitude: spot.latitude, longitude: spot.longitude }}
            title={spot.name}
            description={spot.address}
            pinColor={selectedSpot?.place_id === spot.place_id ? "#2563EB" : "#EF4444"}
            onPress={() => setSelectedSpot(spot)}
          />
        ))}
      </MapView>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="場所・スポットを検索..."
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.searchButtonText}>検索</Text>
          )}
        </TouchableOpacity>
      </View>

      {spots.length > 0 && (
        <View style={styles.resultsList}>
          <FlatList
            horizontal
            data={spots}
            keyExtractor={(item) => item.place_id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.spotCard,
                  selectedSpot?.place_id === item.place_id && styles.spotCardSelected,
                ]}
                onPress={() => {
                  setSelectedSpot(item);
                  setRegion((prev) => ({
                    ...prev,
                    latitude: item.latitude,
                    longitude: item.longitude,
                  }));
                }}
              >
                <Text style={styles.spotName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.spotCategory}>
                  {CATEGORY_LABELS[item.category]}
                </Text>
                {item.rating && (
                  <Text style={styles.spotRating}>★ {item.rating.toFixed(1)}</Text>
                )}
              </TouchableOpacity>
            )}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 8, gap: 8 }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  searchContainer: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchButton: {
    backgroundColor: "#2563EB",
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchButtonText: { color: "#FFFFFF", fontWeight: "600" },
  resultsList: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    height: 110,
  },
  spotCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 12,
    width: 150,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  spotCardSelected: { borderWidth: 2, borderColor: "#2563EB" },
  spotName: { fontSize: 13, fontWeight: "600", color: "#1E293B", marginBottom: 2 },
  spotCategory: { fontSize: 11, color: "#64748B" },
  spotRating: { fontSize: 12, color: "#F59E0B", marginTop: 4 },
});
