import { IssueImage } from "./IssueImage";
import React, { PropsWithChildren } from "react";
import {
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { colors as c, radius, space } from "../theme";

export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  white: { backgroundColor: c.surface },
  body: { padding: space.xl, gap: space.lg, flexGrow: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: space.sm,
  },
  between: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  grow: { flex: 1 },
  stack: { gap: 12 },
  center: { alignItems: "center", gap: 12 },
  title: { fontSize: 25, fontWeight: "700", color: c.navy },
  heading: { fontSize: 18, fontWeight: "700", color: c.navy },
  text: { fontSize: 15, lineHeight: 22, color: c.ink },
  muted: { fontSize: 13, lineHeight: 20, color: c.muted },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: c.muted,
    letterSpacing: 0.6,
  },
  card: {
    backgroundColor: c.surface,
    borderColor: c.border,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: 16,
    gap: 10,
  },
  bar: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderColor: c.border,
  },
  button: {
    minHeight: 48,
    borderRadius: radius.control,
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: c.navy,
  },
  secondary: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.navy,
  },
  btnText: {
    fontWeight: "700",
    fontSize: 15,
    color: c.surface,
    textAlign: "center",
  },
  navy: { color: c.navy },
  link: { fontWeight: "600", color: c.blue },
  tap: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  faded: { opacity: 0.5 },
  field: {
    borderColor: c.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
    backgroundColor: c.surface,
    color: c.ink,
    fontSize: 16,
  },
  multi: { minHeight: 80, textAlignVertical: "top" },
  chip: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    justifyContent: "center",
    backgroundColor: c.surface,
  },
  chosen: { backgroundColor: c.sky, borderColor: c.blue },
  logo: { width: 58, height: 58 },
  photo: { width: "100%", aspectRatio: 2.7, borderRadius: 12 },
  hero: { backgroundColor: c.navy, padding: 22, borderRadius: 16, gap: 8 },
  light: { color: c.surface },
  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 24,
  },
  mint: { backgroundColor: c.mint },
  sky: { backgroundColor: c.sky },
  cream: { backgroundColor: c.cream },
  blush: { backgroundColor: c.blush },
  success: { color: c.success },
  amber: { color: c.amber },
  red: { color: c.red },
  rule: { borderBottomWidth: 1, borderColor: c.border, paddingVertical: 10 },
  logoBlock: {
    alignItems: "center",
    paddingTop: 45,
    paddingBottom: 20,
    gap: 10,
  },
});
export function Copy({
  children,
  kind = "text",
}: PropsWithChildren<{
  kind?: "text" | "title" | "heading" | "muted" | "label";
}>) {
  return <Text style={s[kind]}>{children}</Text>;
}
export function Card({ children }: PropsWithChildren) {
  return <View style={s.card}>{children}</View>;
}
export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && s.secondary,
        (pressed || disabled) && s.faded,
      ]}
    >
      <Text style={[s.btnText, secondary && s.navy]}>{label}</Text>
    </Pressable>
  );
}
export function Link({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.tap}>
      <Text style={s.link}>{label}</Text>
    </Pressable>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={s.stack}>
      <Copy kind="label">{label.toUpperCase()}</Copy>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        {...props}
        style={[s.field, props.multiline && s.multi, props.style]}
      />
    </View>
  );
}
export function Choices<T extends string>({
  values,
  value,
  onChange,
}: {
  values: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={s.wrap}>
      {values.map((item) => (
        <Pressable
          key={item}
          accessibilityRole="button"
          accessibilityState={{ selected: item === value }}
          onPress={() => onChange(item)}
          style={[s.chip, item === value && s.chosen]}
        >
          <Text style={s.navy}>{item}</Text>
        </Pressable>
      ))}
    </View>
  );
}
export function Page({
  children,
  title,
  back,
  white = false,
}: PropsWithChildren<{ title?: string; back?: () => void; white?: boolean }>) {
  return (
    <View style={[s.page, white && s.white]}>
      {title && (
        <View style={[s.row, s.bar]}>
          {back && <Link label="‹ Back" onPress={back} />}
          <Copy kind="heading">{title}</Copy>
        </View>
      )}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.body}
      >
        {children}
      </ScrollView>
    </View>
  );
}
export function Logo() {
  return (
    <Image
      source={require("../../assets/logo.png")}
      accessibilityLabel="Jana-Xohai"
      style={s.logo}
    />
  );
}
export function Photo({ uri }: { uri?: string }) {
  return (
    <IssueImage
      uri={uri}
      accessibilityLabel={uri ? "Issue photograph" : "Select a photograph"}
      style={s.photo}
    />
  );
}
