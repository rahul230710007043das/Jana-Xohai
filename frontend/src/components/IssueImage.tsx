import { useEffect, useState } from "react";
import { Image, ImageProps } from "react-native";
import { call } from "../api/client";
import { useAppState } from "../model/AppState";
export function IssueImage({
  uri,
  ...props
}: Omit<ImageProps, "source"> & { uri?: string }) {
  const { token } = useAppState();
  const [image, setImage] = useState<{ key: string; uri: string }>();
  const key = token + "|" + uri;
  useEffect(() => {
    let current = true;
    if (token && uri?.startsWith("private:"))
      call<{ uri: string }>(
        "/complaints/" + encodeURIComponent(uri.slice(8)) + "/photo",
        token,
      )
        .then((result) => {
          if (current) setImage({ key, uri: result.uri });
        })
        .catch(() => {
          if (current) setImage(undefined);
        });
    return () => {
      current = false;
    };
  }, [key, token, uri]);
  const resolved = uri?.startsWith("private:")
    ? image?.key === key
      ? image.uri
      : undefined
    : uri;
  return (
    <Image
      {...props}
      source={
        resolved ? { uri: resolved } : require("../../assets/landscape.png")
      }
    />
  );
}
