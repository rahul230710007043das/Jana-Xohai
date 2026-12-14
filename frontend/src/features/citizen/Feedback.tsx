import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Button, Copy, Field, Link, Page, s } from "../../components/ui";
import { useAppState } from "../../model/AppState";
import { st } from "./styles";
export function Feedback() {
  const { active, back, saveFeedback } = useAppState();
  const [stars, setStars] = useState(active?.feedback?.stars ?? 0);
  const [comment, setComment] = useState(active?.feedback?.comment ?? "");
  return (
    <Page white title="Rate the resolution" back={back}>
      <View style={s.logoBlock}>
        <Text style={st.dot}>✓</Text>
        <Copy kind="title">Issue marked as resolved</Copy>
        <Copy>How was the municipality's work?</Copy>
        <View style={s.row}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={n + " stars"}
              accessibilityState={{ selected: n === stars }}
              key={n}
              onPress={() => setStars(n)}
              style={s.tap}
            >
              <Text style={st.star}>{n <= stars ? "★" : "☆"}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Field
        label="Comments (optional)"
        placeholder="Share your experience…"
        value={comment}
        onChangeText={setComment}
        multiline
      />
      <Button
        label="Submit Feedback"
        disabled={!stars}
        onPress={() => {
          saveFeedback(stars, comment);
        }}
      />
      <Link label="Skip this step" onPress={back} />
    </Page>
  );
}
