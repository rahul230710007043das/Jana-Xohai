import { StyleSheet } from "react-native";
import { colors as c } from "../../theme";
export const st = StyleSheet.create({
  metric: {
    minWidth: 66,
    flex: 1,
    alignItems: "center",
    padding: 8,
    gap: 8,
    backgroundColor: c.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
  },
  map: { width: "100%", aspectRatio: 390 / 500 },
  star: { fontSize: 32, color: c.amber },
  dot: {
    width: 34,
    height: 34,
    textAlign: "center",
    lineHeight: 34,
    borderRadius: 17,
    color: c.success,
    backgroundColor: c.mint,
  },
  avatar: {
    fontSize: 32,
    fontWeight: "700",
    color: c.navy,
    backgroundColor: c.sky,
    textAlign: "center",
    width: 72,
    height: 72,
    lineHeight: 72,
    borderRadius: 36,
  },
});
