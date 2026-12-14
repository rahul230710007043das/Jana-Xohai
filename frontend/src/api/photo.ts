import { Platform } from "react-native";

export async function appendPhoto(form: FormData, uri: string) {
  if (Platform.OS === "web") {
    const response = await fetch(uri);
    form.append("photo", await response.blob(), "issue.jpg");
  } else
    form.append("photo", {
      uri: uri,
      type: "image/jpeg",
      name: "issue.jpg",
    } as unknown as Blob);
}
