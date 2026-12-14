import React, {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { appendPhoto } from "../api/photo";
import { ApiError, call } from "../api/client";
import { Complaint, Department, Draft, Profile } from "./types";
import { Route } from "../navigation/routes";

const emptyProfile: Profile = { phone: "", name: "", address: "", email: "" };
const newDraft = (): Draft => ({
  category: "Road Damage",
  urgency: "Medium",
  description: "",
  ward: "",
  latitude: "",
  longitude: "",
});
interface Snapshot {
  reports: Complaint[];
  directory: Department[];
  profile: Profile;
}
interface Entry {
  route: Route;
  id?: string;
}
function useConnectedState() {
  const [stack, setStack] = useState<Entry[]>([{ route: "Splash" }]);
  const current = stack[stack.length - 1]!;
  const [reports, setReports] = useState<Complaint[]>([]);
  const [directory, setDirectory] = useState<Department[]>([]);
  const [draft, setDraft] = useState(newDraft);
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [token, setToken] = useState("");
  const credential = useRef("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false),
    sequence = useRef(0),
    retry = useRef({ signature: "", key: "" });
  const lastId = useRef("");
  const active = reports.find((r) => r.id === (current.id || lastId.current));
  const reset = useCallback((route: Route) => setStack([{ route }]), []);
  const go = (route: Route) =>
    setStack((prev) => [...prev, { route, id: current.id }]);
  const open = (id: string, route: "Detail" | "Tracking") =>
    setStack((prev) => [...prev, { route, id }]);
  const back = useCallback(
    () =>
      setStack((prev) =>
        prev.length > 1
          ? prev.slice(0, -1)
          : [{ route: credential.current ? "Home" : "Login" }],
      ),
    [],
  );
  function clear() {
    credential.current = "";
    setToken("");
    setReports([]);
    setDirectory([]);
    setProfile(emptyProfile);
    setDraft(newDraft());
    lastId.current = "";
    retry.current = { signature: "", key: "" };
    setError("");
    reset("Login");
  }
  async function run(task: () => Promise<void>) {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await task();
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401 && credential.current)
        clear();
      setError(
        e instanceof Error ? e.message : "Connection failed. Please retry.",
      );
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function sync(key: string, loadProfile = false) {
    const ticket = ++sequence.current;
    const data = await call<Snapshot>("/state", key);
    if (key !== credential.current || ticket !== sequence.current) return;
    setReports(data.reports);
    setDirectory(data.directory);
    if (loadProfile) setProfile(data.profile);
    return data;
  }
  useEffect(() => {
    if (!token) return;
    let pending = false;
    const id = setInterval(async () => {
      if (pending || lock.current) return;
      pending = true;
      try {
        await sync(token);
      } catch (e) {
        if (credential.current === token) {
          if (e instanceof ApiError && e.status === 401) clear();
          setError(e instanceof Error ? e.message : "Refresh failed.");
        }
      } finally {
        pending = false;
      }
    }, 12000);
    return () => clearInterval(id);
  }, [token]);
  const requestOtp = () =>
    run(async () => {
      await call("/auth/otp/request", "", "POST", { phone: profile.phone });
      if (current.route !== "Otp") go("Otp");
    });
  async function signIn(path: string, body: object, admin: boolean) {
    return run(async () => {
      const { token: key } = await call<{ token: string }>(
        path,
        "",
        "POST",
        body,
      );
      credential.current = key;
      setToken(key);
      try {
        const data = await sync(key, true);
        reset(admin ? "Dashboard" : data?.profile.name ? "Home" : "Setup");
      } catch (e) {
        clear();
        throw e;
      }
    });
  }
  const verify = (code: string) =>
    signIn("/auth/otp/verify", { phone: profile.phone, code }, false);
  const login = (username: string, password: string) =>
    signIn("/admin/auth/login", { username, password }, true);
  const saveProfile = () =>
    run(async () => {
      await call("/users/me", token, "PUT", profile);
      reset("Home");
    });
  const logout = () =>
    run(async () => {
      try {
        await call("/auth/logout", token, "POST");
      } finally {
        clear();
      }
    });
  function identify() {
    return run(async () => {
      if (!draft.latitude.trim() || !draft.longitude.trim())
        throw Error("Enter both coordinates.");
      const data = await call<{ ward: string }>(
        "/locations/identify-ward",
        token,
        "POST",
        { lat: Number(draft.latitude), lon: Number(draft.longitude) },
      );
      setDraft((prev) => ({ ...prev, ward: data.ward }));
      go("Review");
    });
  }
  const submit = () =>
    run(async () => {
      if (!draft.photo) throw Error("Choose a photograph.");
      const signature = JSON.stringify(draft);
      if (retry.current.signature !== signature)
        retry.current = {
          signature,
          key:
            Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
        };
      const form = new FormData();
      for (const field of ["category", "urgency", "description"] as const)
        form.append(field, draft[field]);
      if (draft.accuracy !== undefined)
        form.append("accuracy", String(draft.accuracy));
      form.append("lat", draft.latitude);
      form.append("lon", draft.longitude);
      await appendPhoto(form, draft.photo);
      const receipt = await call<{ id: string }>(
        "/complaints",
        token,
        "POST",
        form,
        { "Idempotency-Key": retry.current.key },
      );
      await sync(token);
      lastId.current = receipt.id;
      setStack([{ route: "Success", id: receipt.id }]);
      setDraft(newDraft());
      retry.current = { signature: "", key: "" };
    });
  const changeStatus = (
    status: Complaint["status"],
    reason: string,
    department?: string,
  ) =>
    run(async () => {
      if (!active) throw Error("Select a report.");
      await call("/admin/complaints/" + active.id, token, "PATCH", {
        status,
        reason,
        department,
        version: active.version,
      });
      await sync(token);
    });
  const saveFeedback = (stars: number, comment: string) =>
    run(async () => {
      if (!active) throw Error("Select a report.");
      await call("/complaints/" + active.id + "/feedback", token, "PUT", {
        stars,
        comment,
      });
      await sync(token);
      back();
    });
  const addDepartment = (name: string, responsibility: string) =>
    run(async () => {
      await call("/admin/departments", token, "POST", { name, responsibility });
      await sync(token);
    });
  return {
    route: current.route,
    go,
    open,
    back,
    reset,
    profile,
    setProfile,
    reports,
    directory,
    draft,
    setDraft,
    active,
    token,
    busy,
    error,
    setError,
    requestOtp,
    verify,
    login,
    saveProfile,
    logout,
    identify,
    submit,
    changeStatus,
    saveFeedback,
    addDepartment,
  };
}
const Context = createContext<ReturnType<typeof useConnectedState> | null>(
  null,
);
export function AppStateProvider({ children }: PropsWithChildren) {
  const state = useConnectedState();
  return <Context.Provider value={state}>{children}</Context.Provider>;
}
export function useAppState() {
  const value = useContext(Context);
  if (!value) throw Error("Missing application provider");
  return value;
}
