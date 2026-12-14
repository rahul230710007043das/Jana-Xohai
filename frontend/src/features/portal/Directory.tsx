import { useState } from "react";
import { View } from "react-native";
import { Button, Card, Copy, Field, Link, s } from "../../components/ui";
import { useAppState } from "../../model/AppState";
import { PortalShell } from "./PortalShell";
export function Directory() {
  const { directory, addDepartment } = useAppState();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [responsibility, setResponsibility] = useState("");
  const valid =
    !!name.trim() &&
    !!responsibility.trim() &&
    !directory.some((d) => d.name.toLowerCase() === name.trim().toLowerCase());
  return (
    <PortalShell title="Department Directory">
      <Card>
        <View style={s.between}>
          <Copy kind="heading">Departments</Copy>
          <Link
            label={adding ? "Cancel" : "+ Add department"}
            onPress={() => setAdding(!adding)}
          />
        </View>
        {adding && (
          <>
            <Field
              label="Department name"
              value={name}
              onChangeText={setName}
            />
            <Field
              label="Responsibility"
              value={responsibility}
              onChangeText={setResponsibility}
            />
            <Button
              label="Save department"
              disabled={!valid}
              onPress={async () => {
                if (!(await addDepartment(name.trim(), responsibility.trim())))
                  return;
                setAdding(false);
                setName("");
                setResponsibility("");
              }}
            />
          </>
        )}
        {directory.map((d) => (
          <View key={d.name} style={[s.between, s.rule]}>
            <View style={s.grow}>
              <Copy kind="heading">{d.name}</Copy>
              <Copy kind="muted">{d.responsibility}</Copy>
            </View>
            <Copy kind="muted">All wards · Active</Copy>
          </View>
        ))}
      </Card>
    </PortalShell>
  );
}
