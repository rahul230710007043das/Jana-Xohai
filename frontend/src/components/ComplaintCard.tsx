import { IssueImage } from "./IssueImage";
import React from "react";
import { Text, View, Image, StyleSheet } from "react-native";
import { Complaint, Status } from "../model/types";
import { Card, Copy, Link, s } from "./ui";
const styles = StyleSheet.create({
  thumb: { width: 76, height: 64, borderRadius: 10 },
});
export function Badge({ status }: { status: Status }) {
  const tone: [
    import("react-native").ViewStyle,
    import("react-native").TextStyle,
  ] =
    status === "Resolved"
      ? [s.mint, s.success]
      : status === "Rejected"
        ? [s.blush, s.red]
        : status === "Pending"
          ? [s.cream, s.amber]
          : [s.sky, s.navy];
  return (
    <View style={[s.pill, tone[0]]}>
      <Text style={tone[1]}>{status}</Text>
    </View>
  );
}
export function ComplaintCard({
  item,
  onOpen,
}: {
  item: Complaint;
  onOpen: () => void;
}) {
  return (
    <Card>
      <View style={s.row}>
        <IssueImage style={styles.thumb} uri={item.photo} />
        <View style={[s.grow, s.stack]}>
          <Copy kind="heading">{item.id}</Copy>
          <Copy kind="muted">
            {item.category} · Ward {item.ward}
          </Copy>
          <Badge status={item.status} />
        </View>
      </View>
      <Link label="View details ›" onPress={onOpen} />
    </Card>
  );
}
