import React, { ComponentType, useEffect } from "react";
import { Text, BackHandler, StatusBar, StyleSheet, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AppStateProvider, useAppState } from "./src/model/AppState";
import { Route } from "./src/navigation/routes";
import { CitizenTabs } from "./src/navigation/CitizenTabs";
import { Splash, Login, Otp, Setup } from "./src/features/auth";
import { Report, Review, Success } from "./src/features/reports";
import {
  Home,
  Nearby,
  Complaints,
  Alerts,
  Profile,
  Tracking,
  Feedback,
} from "./src/features/citizen";
import {
  AdminLogin,
  Dashboard,
  Management,
  Detail,
  Directory,
} from "./src/features/portal";
import { colors } from "./src/theme";
const screens: Record<Route, ComponentType> = {
  Splash,
  Login,
  Otp,
  Setup,
  Report,
  Review,
  Success,
  Home,
  Nearby,
  Complaints,
  Alerts,
  Profile,
  Tracking,
  Feedback,
  AdminLogin,
  Dashboard,
  Management,
  Detail,
  Directory,
};
const tabbed: Route[] = ["Home", "Nearby", "Complaints", "Alerts", "Profile"];
const portal: Route[] = ["Dashboard", "Management", "Detail", "Directory"];
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  shell: { flex: 1, width: "100%", alignSelf: "center" },
  phone: { maxWidth: 520 },
});
const notice = StyleSheet.create({
  error: { backgroundColor: "#FDEDED", color: "#842828", padding: 12 },
  wait: { backgroundColor: "#EAF2FB", padding: 8 },
});
function Navigator() {
  const { route, back, busy, error, setError } = useAppState();
  const Screen = screens[route];
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (["Splash", "Login", "Home", "Dashboard", "Setup"].includes(route)) return false;
        back();
        return true;
      },
    );
    return () => subscription.remove();
  }, [route, back]);
  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View style={[styles.shell, !portal.includes(route) && styles.phone]}>
        {!!error && (
          <Text
            accessibilityRole="alert"
            style={notice.error}
            onPress={() => setError("")}
          >
            {error}
          </Text>
        )}
        {busy && <Text style={notice.wait}>Connecting…</Text>}
        <Screen />
        {tabbed.includes(route) && <CitizenTabs />}
      </View>
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <Navigator />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
