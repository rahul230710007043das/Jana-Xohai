import { useState } from "react";
import { View } from "react-native";
import { Button, Copy, Field, Logo, Page, s } from "../../components/ui";
import { useAppState } from "../../model/AppState";
export function AdminLogin() {
  const { login, back } = useAppState();
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  return (
    <Page white back={back} title="Municipality Portal">
      <View style={s.logoBlock}>
        <Logo />
        <Copy kind="title">Municipality Portal</Copy>
        <Copy kind="muted">Administrator sign in</Copy>
      </View>
      <Field
        label="Email / username"
        autoCapitalize="none"
        placeholder="admin@jorhatmunicipality.gov.in"
        value={user}
        onChangeText={setUser}
      />
      <Field
        label="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Button
        label="Sign In"
        disabled={!user.trim() || !password}
        onPress={() => login(user, password)}
      />
      <Copy kind="muted">Authorized municipal personnel only.</Copy>
    </Page>
  );
}
