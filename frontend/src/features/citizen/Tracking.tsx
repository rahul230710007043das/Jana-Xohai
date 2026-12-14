import { Text, View } from "react-native";
import { Button, Card, Copy, Page, s } from "../../components/ui";
import { Badge } from "../../components/ComplaintCard";
import { useAppState } from "../../model/AppState";
import { st } from "./styles";
export function Tracking() {
  const { active, back, go } = useAppState();
  if (!active)
    return (
      <Page>
        <Copy>Complaint unavailable.</Copy>
      </Page>
    );
  return (
    <Page title="Complaint Details" back={back}>
      <Card>
        <Copy kind="label">COMPLAINT ID</Copy>
        <Copy kind="heading">{active.id}</Copy>
        <Badge status={active.status} />
      </Card>
      <Copy kind="title">{active.category}</Copy>
      <Copy kind="muted">
        Ward {active.ward} · Submitted {active.date}
      </Copy>
      <Copy>{active.description}</Copy>
      <Copy kind="heading">Status history</Copy>
      {active.history.map((entry, i) => (
        <View key={i} style={[s.row, s.rule]}>
          <Text style={st.dot}>✓</Text>
          <View style={s.grow}>
            <Copy>{entry}</Copy>
          </View>
        </View>
      ))}
      <Card>
        <Copy>This timeline updates while the app is open.</Copy>
      </Card>
      {active.status === "Resolved" && (
        <Button
          label={active.feedback ? "Edit feedback" : "Rate the resolution"}
          onPress={() => go("Feedback")}
        />
      )}
    </Page>
  );
}
