import { View } from "react-native";
import { Button, Card, Copy, Link, Page, Photo, s } from "../../components/ui";
import { useAppState } from "../../model/AppState";
export function Review() {
  const { draft, back, submit } = useAppState();
  return (
    <Page title="Review & Submit" back={back} white>
      <Copy kind="title">Check your report</Copy>
      <Copy kind="muted">
        Make sure the details are correct before submitting.
      </Copy>
      <Photo uri={draft.photo} />
      {[
        ["Category", draft.category],
        ["Description", draft.description],
        [
          "Location",
          draft.ward + " · " + draft.latitude + ", " + draft.longitude,
        ],
      ].map(([label, value]) => (
        <View key={label} style={s.rule}>
          <Copy kind="label">{label?.toUpperCase()}</Copy>
          <View style={s.between}>
            <View style={s.grow}>
              <Copy>{value}</Copy>
            </View>
            <Link label="Edit" onPress={back} />
          </View>
        </View>
      ))}
      <Card>
        <Copy kind="heading">Evidence review</Copy>
        <Copy kind="muted">
          A municipal reviewer will verify your photograph.
        </Copy>
      </Card>
      <Button label="Submit Complaint" onPress={submit} />
    </Page>
  );
}
