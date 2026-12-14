import { useState } from "react";
import { Card, Choices, Copy, Field } from "../../components/ui";
import { useAppState } from "../../model/AppState";
import { statuses } from "../../model/types";
import { PortalShell } from "./PortalShell";
import { RecordsTable } from "./RecordsTable";
export function Management() {
  const { reports } = useAppState();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const visible = reports.filter(
    (r) =>
      (filter === "All" || r.status === filter) &&
      (r.id + " " + r.category)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <PortalShell title="Complaint Management">
      <Card>
        <Copy kind="heading">All complaints</Copy>
        <Field
          label="Search"
          placeholder="Search complaint ID or category"
          value={query}
          onChangeText={setQuery}
        />
        <Choices
          values={["All", ...statuses]}
          value={filter}
          onChange={setFilter}
        />
        {visible.length ? (
          <RecordsTable items={visible} />
        ) : (
          <Copy>No matching complaints.</Copy>
        )}
      </Card>
    </PortalShell>
  );
}
