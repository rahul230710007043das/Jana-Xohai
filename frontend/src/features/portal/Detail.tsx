import { useState } from "react";
import { useWindowDimensions, View } from "react-native";
import {
  Button,
  Card,
  Choices,
  Copy,
  Field,
  Link,
  Photo,
  s,
} from "../../components/ui";
import { Badge } from "../../components/ComplaintCard";
import { useAppState } from "../../model/AppState";
import { Status } from "../../model/types";
import { PortalShell } from "./PortalShell";
import { st } from "./styles";
export function Detail() {
  const { active, changeStatus, directory, go } = useAppState();
  const wide = useWindowDimensions().width >= 960;
  const [reason, setReason] = useState("");
  const [reject, setReject] = useState(false);
  const [dept, setDept] = useState(directory[0]?.name || "");
  function change(
    status: Status,
    note: string,
    department = active?.department,
  ) {
    changeStatus(
      status,
      status === "Rejected" ? reason.trim() : "",
      department,
    );
  }
  if (!active)
    return (
      <PortalShell title="Complaint Details">
        <Copy>Complaint unavailable.</Copy>
      </PortalShell>
    );
  return (
    <PortalShell title="Complaint Details">
      <View style={s.between}>
        <Copy kind="heading">{active.id}</Copy>
        <Badge status={active.status} />
      </View>
      <View style={wide ? st.cols : s.stack}>
        <View style={st.panel}>
          <Card>
            <Photo uri={active.photo} />
            <Copy kind="heading">
              {active.category} · Ward {active.ward}
            </Copy>
            <Copy>{active.description}</Copy>
            <Copy kind="label">LOCATION</Copy>
            <Copy>
              {active.lat}, {active.lon}
            </Copy>
            <Copy kind="label">SUBMITTED BY</Copy>
            <Copy>{active.reporter}</Copy>
          </Card>
        </View>
        <View style={st.panel}>
          <Card>
            <Copy kind="heading">Review decision</Copy>
            {active.status === "Pending" && (
              <>
                <Button
                  label="Verify complaint"
                  onPress={() => change("Verified", "Verified by municipality")}
                />
                <Button
                  secondary
                  label="Reject complaint"
                  onPress={() => setReject(true)}
                />
                {reject && (
                  <>
                    <Field
                      label="Rejection reason"
                      value={reason}
                      onChangeText={setReason}
                    />
                    <Button
                      label="Confirm rejection"
                      disabled={!reason.trim()}
                      onPress={() =>
                        change("Rejected", "Rejected · " + reason.trim())
                      }
                    />
                  </>
                )}
              </>
            )}
            {active.status === "Verified" && (
              <>
                <Copy kind="label">ASSIGN DEPARTMENT</Copy>
                <Choices
                  values={directory.map((d) => d.name)}
                  value={dept}
                  onChange={setDept}
                />
                <Button
                  label="Assign department"
                  disabled={!dept}
                  onPress={() =>
                    change("Assigned", "Assigned to " + dept, dept)
                  }
                />
              </>
            )}
            {active.department && <Copy>Department · {active.department}</Copy>}
            {active.status === "Assigned" && (
              <Button
                label="Start work"
                onPress={() => change("In progress", "Work in progress")}
              />
            )}
            {active.status === "In progress" && (
              <Button
                label="Mark resolved"
                onPress={() => change("Resolved", "Resolved by municipality")}
              />
            )}
          </Card>
          <Card>
            <Copy kind="heading">Status history</Copy>
            {active.history.map((v, i) => (
              <Copy key={i}>{v}</Copy>
            ))}
          </Card>
        </View>
      </View>
      <Link label="Back to complaints" onPress={() => go("Management")} />
    </PortalShell>
  );
}
