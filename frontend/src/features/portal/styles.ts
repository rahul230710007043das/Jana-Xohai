import { StyleSheet } from "react-native";
export const st = StyleSheet.create({
  cols: { flexDirection: "row", gap: 18, alignItems: "flex-start" },
  stat: { minWidth: 120, flex: 1 },
  chart: { width: "100%", aspectRatio: 430 / 190 },
  panel: { flex: 1, gap: 14 },
});
