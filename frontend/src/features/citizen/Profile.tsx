import { useState } from "react";
import { Text, View } from "react-native";
import { Button, Card, Copy, Link, Page, s } from "../../components/ui";
import { useAppState } from "../../model/AppState";
import { st } from "./styles";
export function Profile() {
  const { profile, go, logout } = useAppState();
  const [info, setInfo] = useState("");
  return (
    <Page title="Profile & Settings">
      <View style={s.center}>
        <Text style={st.avatar}>{(profile.name || "Citizen").slice(0, 1)}</Text>
        <Copy kind="title">{profile.name || "Citizen"}</Copy>
        <Copy kind="muted">Citizen · Jorhat</Copy>
      </View>
      <Card>
        <Copy kind="heading">Mobile number</Copy>
        <Copy>{profile.phone || "Guest session"}</Copy>
      </Card>
      <Card>
        <Link label="Municipality information ›" onPress={() => go("Nearby")} />
        <Link label="My complaint history ›" onPress={() => go("Complaints")} />
        {[
          ["Language preference", "English"],
          [
            "Help & Support",
            "Open My Complaints and select a report to see its history.",
          ],
          ["About Jana-Xohai", "Jana-Xohai · Version 1.0"],
        ].map(([label, detail]) => (
          <Link
            key={label}
            label={label! + " ›"}
            onPress={() => setInfo(detail!)}
          />
        ))}
        {!!info && <Copy>{info}</Copy>}
      </Card>
      <Button secondary label="Logout" onPress={logout} />
    </Page>
  );
}
