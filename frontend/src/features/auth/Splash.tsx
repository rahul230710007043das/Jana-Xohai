import { useEffect } from "react";
import { Image, View } from "react-native";
import { Copy, Logo, s } from "../../components/ui";
import { useAppState } from "../../model/AppState";
import { styles } from "./styles";
export function Splash() {
  const { reset } = useAppState();
  useEffect(() => {
    const timer = setTimeout(() => reset("Login"), 1400);
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={styles.splash}>
      <View style={s.center}>
        <Logo />
        <Copy kind="title">Jana-Xohai</Copy>
        <Copy>Your City. Your Voice.</Copy>
        <Copy>Better Tomorrow.</Copy>
      </View>
      <Image
        source={require("../../../assets/skyline.png")}
        style={styles.city}
        resizeMode="stretch"
      />
      <Copy kind="muted">Loading your city experience…</Copy>
    </View>
  );
}
