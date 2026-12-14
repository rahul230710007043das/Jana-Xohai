import { useState } from "react";
import { Choices, Copy, Page } from "../../components/ui";
import { ComplaintCard } from "../../components/ComplaintCard";
import { useAppState } from "../../model/AppState";
export function Complaints() {
  const { reports, open } = useAppState();
  const [filter, setFilter] = useState("All");
  const visible = reports.filter(
    (r) => filter === "All" || r.status === filter,
  );
  return (
    <Page title="My Complaints">
      <Copy kind="title">Your reports</Copy>
      <Copy kind="muted">Track every issue you have submitted.</Copy>
      <Choices
        values={["All", "Pending", "In progress", "Resolved"]}
        value={filter}
        onChange={setFilter}
      />
      {visible.map((item) => (
        <ComplaintCard
          key={item.id}
          item={item}
          onOpen={() => open(item.id, "Tracking")}
        />
      ))}
      {!visible.length && <Copy>No complaints with this status.</Copy>}
    </Page>
  );
}
