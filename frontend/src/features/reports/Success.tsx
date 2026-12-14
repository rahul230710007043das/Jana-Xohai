import { View, Text } from "react-native";
import { Button, Card, Copy, Page, s } from "../../components/ui";
import { useAppState } from "../../model/AppState";
import { st } from "./styles";
export function Success() {
  const { active, reset, open } = useAppState();
  if (!active)
    return (
      <Page>
        <Copy>Report unavailable.</Copy>
      </Page>
    );
  return (
    <Page white>
      <View style={[s.center, st.space]}>
        <Text style={st.tick}>✓</Text>
        <Copy kind="title">Complaint Submitted!</Copy>
        <Copy kind="muted">Your report has been saved.</Copy>
      </View>
      <Card>
        <Copy kind="label">COMPLAINT REFERENCE</Copy>
        <Copy kind="heading">{active.id}</Copy>
      </Card>
      <Button
        label="Track Complaint"
        onPress={() => open(active.id, "Tracking")}
      />
      <Button secondary label="Back to Home" onPress={() => reset("Home")} />
      <Copy kind="muted">Thank you for helping improve your city.</Copy>
    </Page>
  );
}
