import { Button, Card, Copy, Field, Page } from "../../components/ui";
import { useAppState } from "../../model/AppState";
export function Setup() {
  const { profile, setProfile, saveProfile, logout } = useAppState();
  return (
    <Page title="Set up your profile" back={logout} white>
      <Copy kind="title">A little about you</Copy>
      <Copy kind="muted">
        This helps your municipality identify your report.
      </Copy>
      {(
        [
          ["name", "Full name"],
          ["email", "Email (optional)"],
          ["address", "Address (optional)"],
        ] as const
      ).map(([key, label]) => (
        <Field
          key={key}
          label={label}
          value={profile[key]}
          onChangeText={(v) => setProfile({ ...profile, [key]: v })}
        />
      ))}
      <Button
        label="Save & Continue"
        disabled={!profile.name.trim()}
        onPress={saveProfile}
      />
    </Page>
  );
}
