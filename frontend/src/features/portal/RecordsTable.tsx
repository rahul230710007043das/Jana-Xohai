import React from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Card, Copy, Link, s } from "../../components/ui";
import { Badge } from "../../components/ComplaintCard";
import { Complaint } from "../../model/types";
import { useAppState } from "../../model/AppState";
const st = StyleSheet.create({
  table: { minWidth: 740, flexGrow: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  cell: { flex: 1 },
  id: { flex: 1.6 },
});
export function RecordsTable({ items }: { items: Complaint[] }) {
  const { open } = useAppState();
  const { width } = useWindowDimensions();
  if (width < 740) {
    return (
      <View style={s.stack}>
        {items.map((report) => (
          <Card key={report.id}>
            <Copy kind="heading">{report.category}</Copy>
            <Copy>{report.id}</Copy>
            <Copy kind="muted">Ward {report.ward} · {report.date}</Copy>
            <Badge status={report.status} />
            <Link label="View complaint" onPress={() => open(report.id, "Detail")} />
          </Card>
        ))}
      </View>
    );
  }
  return (
    <ScrollView horizontal contentContainerStyle={s.grow}>
      <View style={st.table}>
        <View style={[st.row, s.rule]}>
          {["Complaint ID", "Category", "Ward", "Date", "Status", "Action"].map(
            (v, i) => (
              <Text key={v} style={[s.label, i === 0 ? st.id : st.cell]}>
                {v.toUpperCase()}
              </Text>
            ),
          )}
        </View>
        {items.map((r) => (
          <View key={r.id} style={[st.row, s.rule]}>
            <Text style={[st.id, s.text]}>{r.id}</Text>
            {[r.category, r.ward, r.date].map((v, i) => (
              <Text key={i} style={[st.cell, s.text]}>
                {v}
              </Text>
            ))}
            <View style={st.cell}>
              <Badge status={r.status} />
            </View>
            <View style={st.cell}>
              <Link label="View â†’" onPress={() => open(r.id, "Detail")} />
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
