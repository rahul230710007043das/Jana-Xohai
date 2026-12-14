import { Card, Copy, Link, Page } from "../../components/ui";
import { useAppState } from "../../model/AppState";
export function Alerts() {
  const { reports, open } = useAppState();
  return (
    <Page title="Notifications">
      <Copy kind="title">Recent updates</Copy>
      <Copy kind="muted">Stay informed about your reports.</Copy>
      {reports.map((r) => (
        <Card key={r.id}>
          <Copy kind="heading">{r.history[r.history.length - 1]}</Copy>
          <Link label={r.id + " ›"} onPress={() => open(r.id, "Tracking")} />
        </Card>
      ))}
      {!reports.length && <Copy>No complaint updates yet.</Copy>}
    </Page>
  );
}
