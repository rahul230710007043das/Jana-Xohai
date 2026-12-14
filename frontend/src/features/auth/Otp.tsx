import { useEffect, useState } from "react";
import { Button, Copy, Field, Link, Page } from "../../components/ui";
import { useAppState } from "../../model/AppState";
import { styles } from "./styles";
export function Otp() {
  const { profile, verify, requestOtp, back } = useAppState();
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(24);
  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  return (
    <Page white title="Verify your number" back={back}>
      <Copy kind="title">Enter the 6-digit code</Copy>
      <Copy kind="muted">Mobile number · +91 {profile.phone}</Copy>
      <Field
        label="Verification code"
        keyboardType="number-pad"
        maxLength={6}
        value={code}
        onChangeText={setCode}
        style={styles.otp}
      />
      {seconds ? (
        <Copy kind="muted">
          Resend code in 00:{String(seconds).padStart(2, "0")}
        </Copy>
      ) : (
        <Link
          label="Resend code"
          onPress={async () => {
            if (await requestOtp()) setSeconds(60);
          }}
        />
      )}
      <Button
        label="Verify & Continue"
        disabled={code.length !== 6}
        onPress={() => verify(code)}
      />
      <Link label="Wrong number? Change number" onPress={back} />
    </Page>
  );
}
