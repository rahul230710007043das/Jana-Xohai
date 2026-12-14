import React, { PropsWithChildren } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Copy, Logo, s } from "../../components/ui";
import { useAppState } from "../../model/AppState";
import { colors as c } from "../../theme";
const styles = StyleSheet.create({
  desktop: { flex: 1, flexDirection: "row", backgroundColor: c.background },
  mobile: { flex: 1, backgroundColor: c.background },
  sidebar: { width: 230, padding: 20, gap: 16, backgroundColor: c.navy },
  compact: { paddingHorizontal: 12, backgroundColor: c.navy, flexGrow: 0 },
  item: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  active: { backgroundColor: "#285580" },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
  },
});
const links = [
  ["Dashboard", "Dashboard"],
  ["Management", "Complaints"],
  ["Directory", "Departments"],
] as const;
export function PortalShell({
  title,
  children,
}: PropsWithChildren<{ title: string }>) {
  const { route, go, logout } = useAppState();
  const wide = useWindowDimensions().width >= 820;
  const nav = (
    <>
      {links.map(([dest, label]) => (
        <Pressable
          key={dest}
          accessibilityRole="button"
          onPress={() => go(dest)}
          style={[
            styles.item,
            (route === dest || (route === "Detail" && dest === "Management")) &&
              styles.active,
          ]}
        >
          <Text style={s.light}>{label}</Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        style={styles.item}
        onPress={logout}
      >
        <Text style={s.light}>↪ Logout</Text>
      </Pressable>
    </>
  );
  return (
    <View style={wide ? styles.desktop : styles.mobile}>
      {wide ? (
        <View style={styles.sidebar}>
          <Logo />
          <Text style={[s.heading, s.light]}>Jana-Xohai</Text>
          <Text style={s.light}>MUNICIPALITY PORTAL</Text>
          {nav}
        </View>
      ) : (
        <ScrollView
          horizontal
          style={styles.compact}
          contentContainerStyle={s.row}
        >
          {nav}
        </ScrollView>
      )}
      <View style={s.grow}>
        <View style={[s.between, styles.header]}>
          <Copy kind="heading">{title}</Copy>
          <Copy kind="muted">Jorhat Municipality</Copy>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.body}
        >
          <Copy kind="muted">Overview / {title}</Copy>
          {children}
        </ScrollView>
      </View>
    </View>
  );
}
