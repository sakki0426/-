import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2563EB",
        tabBarInactiveTintColor: "#94A3B8",
        tabBarStyle: { borderTopColor: "#E2E8F0" },
        headerStyle: { backgroundColor: "#2563EB" },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "ホーム", tabBarLabel: "ホーム", tabBarIcon: ({ color }) => <TabIcon emoji="🏠" color={color} /> }}
      />
      <Tabs.Screen
        name="map"
        options={{ title: "マップ", tabBarLabel: "マップ", tabBarIcon: ({ color }) => <TabIcon emoji="🗺️" color={color} /> }}
      />
      <Tabs.Screen
        name="recommendations"
        options={{ title: "おすすめ", tabBarLabel: "おすすめ", tabBarIcon: ({ color }) => <TabIcon emoji="✨" color={color} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: "設定", tabBarLabel: "設定", tabBarIcon: ({ color }) => <TabIcon emoji="⚙️" color={color} /> }}
      />
    </Tabs>
  );
}

function TabIcon({ emoji, color }: { emoji: string; color: string }) {
  const { Text } = require("react-native");
  return <Text style={{ fontSize: 20, opacity: color === "#2563EB" ? 1 : 0.5 }}>{emoji}</Text>;
}
