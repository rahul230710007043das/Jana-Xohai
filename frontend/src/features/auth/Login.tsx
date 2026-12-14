import { useState } from "react";
import { View } from "react-native";
import { Button, Copy, Field, Link, Logo, Page, s } from "../../components/ui";
import { useAppState } from "../../model/AppState";
export function Login() {
  const { go, profile, setProfile, requestOtp } = useAppState();
  const [register, setRegister] = useState(false);
  return (
    <Page white>
      <View style={s.logoBlock}>
        <Logo />
        <Copy kind="title">
          {register ? "Create an account" : "Welcome Back!"}
        </Copy>
        <Copy kind="muted">Sign in to report issues and track progress</Copy>
      </View>
      <Field
        label="Mobile number (+91)"
        placeholder="Enter mobile number"
        keyboardType="phone-pad"
        maxLength={10}
        value={profile.phone}
        onChangeText={(phone) =>
          setProfile({ ...profile, phone: phone.replace(/\D/g, "") })
        }
      />
      <Button
        label="Send OTP"
        disabled={profile.phone.length !== 10}
        onPress={requestOtp}
      />
      <View style={s.center}>
        <Link
          label={
            register
              ? "Already registered? Sign in"
              : "Don't have an account? Register"
          }
          onPress={() => setRegister(!register)}
        />
        <Copy kind="muted">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </Copy>
        <Link label="Municipality Portal" onPress={() => go("AdminLogin")} />
      </View>
    </Page>
  );
}
