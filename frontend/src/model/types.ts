export const categories = [
  "Road Damage",
  "Garbage",
  "Water Supply",
  "Streetlights",
  "Drainage",
  "Others",
] as const;
export const urgencies = ["Low", "Medium", "High"] as const;
export const statuses = [
  "Pending",
  "Verified",
  "Assigned",
  "In progress",
  "Resolved",
  "Rejected",
] as const;
export type Category = (typeof categories)[number];
export type Urgency = (typeof urgencies)[number];
export type Status = (typeof statuses)[number];
export interface Draft {
  category: Category;
  urgency: Urgency;
  description: string;
  ward: string;
  accuracy?: number;
  latitude: string;
  longitude: string;
  photo?: string;
}
export interface Complaint extends Omit<Draft, "latitude" | "longitude" | "accuracy"> {
  id: string;
  version: number;
  lat: number;
  lon: number;
  status: Status;
  date: string;
  reporter: string;
  department?: string;
  history: string[];
  feedback?: { stars: number; comment: string };
}
export interface Department {
  name: string;
  responsibility: string;
}
export interface Profile {
  name: string;
  phone: string;
  email: string;
  address: string;
}
