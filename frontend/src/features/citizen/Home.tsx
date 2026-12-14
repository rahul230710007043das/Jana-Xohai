import { Text, View } from "react-native";
import { Button, Card, Copy, Link, Page, s } from "../../components/ui";
import { ComplaintCard } from "../../components/ComplaintCard";
import { useAppState } from "../../model/AppState";
import { st } from "./styles";
export function Home() {
  const { profile, reports, go, open } = useAppState();
  return (
    <Page>
      <View style={s.between}>
        <View>
          <Copy kind="muted">Good morning,</Copy>
          <Copy kind="title">{profile.name || "Citizen"}!</Copy>
          <Link label="Jorhat municipality" onPress={() => go("Nearby")} />
        </View>
        <Link label="Alerts" onPress={() => go("Alerts")} />
      </View>
      <View style={s.hero}>
        <Text style={[s.heading, s.light]}>Something needs attention?</Text>
        <Text style={s.light}>Report a civic problem</Text>
        <Button
          secondary
          label="＋  Report a Problem"
          onPress={() => go("Report")}
        />
      </View>
      <Copy kind="heading">Your complaints</Copy>
      <View style={s.wrap}>
        {["Total", "Pending", "Resolved", "In progress"].map((label) => (
          <View key={label} style={st.metric}>
            <Copy kind="heading">
              {label === "Total"
                ? reports.length
                : reports.filter((r) => r.status === label).length}
            </Copy>
            <Copy kind="muted">{label}</Copy>
          </View>
        ))}
      </View>
      <View style={s.between}>
        <Copy kind="heading">Recent complaints</Copy>
        <Link label="View all" onPress={() => go("Complaints")} />
      </View>
      {reports[0] ? (
        <ComplaintCard
          item={reports[0]!}
          onOpen={() => open(reports[0]!.id, "Tracking")}
        />
      ) : (
        <Copy>No complaints yet.</Copy>
      )}
      <Copy kind="heading">Municipality updates</Copy>
      <Card>
        <Copy kind="heading">No announcements</Copy>
        <Copy kind="muted">Municipal updates will appear here.</Copy>
      </Card>
    </Page>
  );
}
