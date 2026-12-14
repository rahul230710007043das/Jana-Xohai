import { call } from "../../api/client";
import { appendPhoto } from "../../api/photo";
import { useEffect, useState } from "react";
import { View, Text, Pressable, Platform } from "react-native";
import * as Location from "expo-location";
import * as Picker from "expo-image-picker";
import {
  Button,
  Card,
  Choices,
  Copy,
  Field,
  Link,
  Page,
  Photo,
  s,
} from "../../components/ui";
import { useAppState } from "../../model/AppState";
import { categories, urgencies } from "../../model/types";
import { icons, st } from "./styles";
export function Report() {
  const { draft, setDraft, identify, back, token } = useAppState();
  const [locating, setLocating] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [prediction, setPrediction] = useState<{
    photo: string; attempt: number; message: string; failed: boolean;
  }>();
  const photo = draft.photo;
  useEffect(() => {
    if (!photo) return;
    const uri = photo;
    let current = true;
    async function analyze() {
      try {
        const form = new FormData();
        await appendPhoto(form, uri);
        const result = await call<{ label: string | null; count: number }>(
          "/detections", token, "POST", form,
        );
        if (current) setPrediction({
          photo: uri, attempt, failed: false,
          message: result.label ? result.label + " detected" : "No object detected",
        });
      } catch (error) {
        if (current) setPrediction({ photo: uri, attempt, failed: true,
          message: error instanceof Error ? error.message : "Photo analysis failed." });
      }
    }
    void analyze();
    return () => { current = false; };
  }, [photo, token, attempt]);
  const result = prediction?.photo === photo && prediction?.attempt === attempt ? prediction : undefined;
  async function locateDevice() {
    setLocating(true);
    try {
      const access = await Location.requestForegroundPermissionsAsync();
      if (!access.granted)
        throw Error("Location permission denied. Enter coordinates manually.");
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setDraft((prev) => ({
        ...prev,
        latitude: String(coords.latitude),
        longitude: String(coords.longitude),
        accuracy: coords.accuracy ?? undefined,
        ward: "",
      }));
      setError("");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Location unavailable. Enter coordinates manually.",
      );
    } finally {
      setLocating(false);
    }
  }
  const [error, setError] = useState("");
  async function choosePhoto(source: "library" | "camera") {
    try {
      if (source === "camera") {
        const permission = await Picker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setError("Camera permission is needed to take a photo. You can also choose an existing image.");
          return;
        }
      }
      const launch = source === "camera" ? Picker.launchCameraAsync : Picker.launchImageLibraryAsync;
      const result = await launch({
        mediaTypes: ["images"],
        quality: 0.8,
      });
      if (!result.canceled) {
        const uri = result.assets[0]?.uri;
        if (uri) setDraft((prev) => ({ ...prev, photo: uri }));
      }
      setError("");
    } catch {
      setError("Could not open the photo source. Try again.");
    }
  }
  return (
    <Page title="Report a Problem" back={back} white>
      <Copy kind="label">SELECT CATEGORY</Copy>
      <View style={s.wrap}>
        {categories.map((cat, i) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: draft.category === cat }}
            key={cat}
            onPress={() => setDraft({ ...draft, category: cat })}
            style={[st.tile, cat === draft.category && s.chosen]}
          >
            <Text style={s.heading}>{icons[i]}</Text>
            <Text style={st.tileText}>{cat}</Text>
          </Pressable>
        ))}
      </View>
      <Copy kind="label">ISSUE PHOTO</Copy>
      {Platform.OS !== "web" && (
        <Button label="Take a photo" onPress={() => choosePhoto("camera")} />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose issue photo"
        onPress={() => choosePhoto("library")}
      >
        <Photo uri={draft.photo} />
      </Pressable>
      <Link
        label={draft.photo ? "Change photo" : "Choose a photograph"}
        onPress={() => choosePhoto("library")}
      />
      {photo && (
        <Card>
          <Copy kind="heading">Pothole detection</Copy>
          <Text accessibilityLiveRegion="polite">{result?.message ?? "Checking photograph�"}</Text>
          {result?.failed && <Link label="Retry detection" onPress={() => setAttempt(n => n + 1)} />}
        </Card>
      )}
      {!!error && <Copy>{error}</Copy>}
      <Copy kind="label">LOCATION</Copy>
      <Button
        label={locating ? "Locating…" : "Use current location"}
        disabled={locating}
        onPress={locateDevice}
      />
      {draft.accuracy !== undefined && (
        <Copy kind="muted">
          GPS accuracy ±{Math.round(draft.accuracy)} m. Confirm the point before
          continuing.
        </Copy>
      )}
      <Field
        label="Latitude"
        placeholder="Latitude of the issue"
        value={draft.latitude}
        onChangeText={(latitude) =>
          setDraft({ ...draft, latitude, accuracy: undefined, ward: "" })
        }
      />
      <Field
        label="Longitude"
        placeholder="Longitude of the issue"
        value={draft.longitude}
        onChangeText={(longitude) =>
          setDraft({ ...draft, longitude, accuracy: undefined, ward: "" })
        }
      />
      <Field
        label="Description"
        placeholder="Describe the issue…"
        multiline
        value={draft.description}
        onChangeText={(description) => setDraft({ ...draft, description })}
      />
      <Copy kind="label">URGENCY</Copy>
      <Choices
        values={urgencies}
        value={draft.urgency}
        onChange={(urgency) => setDraft({ ...draft, urgency })}
      />
      <Button
        label="Continue to Review"
        disabled={
          !draft.description.trim() ||
          !draft.photo ||
          !draft.latitude.trim() ||
          !draft.longitude.trim()
        }
        onPress={identify}
      />
    </Page>
  );
}
