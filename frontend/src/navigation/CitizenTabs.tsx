import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAppState } from "../model/AppState";
import { colors as c } from "../theme";
const tabs = [
  ["Home", "⌂", "Home"],
  ["Complaints", "▤", "Complaints"],
  ["Report", "+", "Report"],
  ["Alerts", "♧", "Alerts"],
  ["Profile", "●", "Profile"],
] as const;
const st = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderColor: c.border,
    paddingVertical: 8,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  icon: { fontSize: 20, color: c.navy },
  plus: {
    borderRadius: 24,
    width: 44,
    height: 44,
    textAlign: "center",
    lineHeight: 42,
    backgroundColor: c.teal,
    color: c.surface,
    fontSize: 26,
  },
  label: { fontSize: 12, color: c.muted },
  selected: { color: c.blue, fontWeight: "700" },
});
export function CitizenTabs() {
  const { route, go, reset } = useAppState();
  return (
    <View style={st.bar}>
      {tabs.map(([target, icon, label]) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ selected: route === target }}
          style={st.tab}
          key={target}
          onPress={() => (target === "Report" ? go(target) : reset(target))}
        >
          <Text style={target === "Report" ? st.plus : st.icon}>{icon}</Text>
          {target !== "Report" && (
            <Text style={[st.label, target === route && st.selected]}>
              {label}
            </Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}
