import { StyleSheet } from "react-native";
import { colors } from "../../theme";
export const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.sky,
    justifyContent: "space-evenly",
    alignItems: "center",
  },
  city: { width: "100%", height: "30%" },
  otp: { letterSpacing: 12, textAlign: "center", fontSize: 24 },
});
