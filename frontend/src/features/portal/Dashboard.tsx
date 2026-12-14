import { Image, useWindowDimensions, View } from "react-native";
import { Card, Copy, s } from "../../components/ui";
import { useAppState } from "../../model/AppState";
import { PortalShell } from "./PortalShell";
import { RecordsTable } from "./RecordsTable";
import { st } from "./styles";
export function Dashboard() {
  const { reports } = useAppState();
  const wide = useWindowDimensions().width >= 960;
  return (
    <PortalShell title="Dashboard">
      <View style={s.wrap}>
        {["Total complaints", "Pending", "In progress", "Resolved"].map(
          (v, i) => (
            <View key={v} style={st.stat}>
              <Card>
                <Copy kind="muted">{v}</Copy>
                <Copy kind="title">
                  {i === 0
                    ? reports.length
                    : reports.filter((r) => r.status === v).length}
                </Copy>
              </Card>
            </View>
          ),
        )}
      </View>
      <Card>
        <Copy kind="heading">Categories</Copy>
        {[...new Set(reports.map((r) => r.category))].map((cat) => (
          <Copy key={cat}>
            {cat} · {reports.filter((r) => r.category === cat).length}
          </Copy>
        ))}
        {!reports.length && <Copy>No reports yet.</Copy>}
      </Card>
      <Card>
        <Copy kind="heading">Recent complaints</Copy>
        <RecordsTable items={reports.slice(0, 3)} />
      </Card>
    </PortalShell>
  );
}
