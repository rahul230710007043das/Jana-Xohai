import { StyleSheet } from "react-native";
import { colors as c } from "../../theme";
export const icons = ["▰", "▤", "◆", "☼", "≋", "•••"];
export const st = StyleSheet.create({
  tile: {
    width: "31%",
    alignItems: "center",
    minHeight: 65,
    justifyContent: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 12,
    backgroundColor: c.surface,
  },
  tileText: { fontSize: 12, color: c.navy, textAlign: "center" },
  tick: { fontSize: 45, color: c.success },
  space: { marginTop: 60 },
});
