"use client";
import { useCallback, useEffect, useState } from "react";
import { Plus, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import type { Doctor, Patient, Role } from "@/lib/types";
import { Button } from "./ui/Button";
import { Input, Select } from "./ui/Input";
import { Card, CardHeader } from "./ui/Card";
import { Modal } from "./ui/Modal";
interface Account {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
}
interface Event {
  id: string;
  action: string;
  actor: string;
  createdAt: string;
}
export default function AccountManagement({
  doctors,
  patients,
}: {
  doctors: Doctor[];
  patients: Patient[];
}) {
  const [users, setUsers] = useState<Account[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("doctor");
  const [profileId, setProfileId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState("");
  const load = useCallback(async () => {
    const [accounts, audit] = await Promise.all([
      api<{ users: Account[] }>("/api/users"),
      api<{ events: Event[] }>("/api/audit"),
    ]);
    setUsers(accounts.users);
    setEvents(audit.events);
  }, []);
  useEffect(() => {
    void load().catch((e) => setError(e.message));
  }, [load]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved("");
    setBusy(true);
    try {
      await api("/api/users", {
        name,
        email,
        password,
        role,
        ...(role === "doctor"
          ? { doctorId: profileId }
          : role === "patient"
            ? { patientId: profileId }
            : {}),
      });
      setOpen(false);
      setPassword("");
      setName("");
      setEmail("");
      setSaved(
        "Account created. Share its credentials through your approved secure channel.",
      );
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create account.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      {error && !open && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-xs text-red-700"
        >
          {error}
        </p>
      )}
      {saved && (
        <p
          role="status"
          className="rounded-xl bg-teal-50 p-3 text-xs text-teal-800"
        >
          {saved}
        </p>
      )}
      <Card>
        <CardHeader
          title="People & access"
          subtitle="Accounts have a fixed role and a linked clinical profile."
          action={
            <Button
              type="button"
              onClick={() => {
                setOpen(true);
                setError("");
              }}
              icon={<Plus size={15} />}
            >
              Add account
            </Button>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="p-4">Team member</th>
                <th className="p-4">Email</th>
                <th className="p-4">Access</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-100">
                  <td className="p-4 font-medium">{u.name}</td>
                  <td className="p-4 text-slate-500">{u.email}</td>
                  <td className="p-4 capitalize">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-teal-50 px-2 py-1 text-teal-800">
                      <ShieldCheck size={12} />
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500">
                    {u.active ? "Active" : "Disabled"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card>
        <CardHeader
          title="Activity log"
          subtitle="The latest 100 recorded changes. Clinical text and passwords are excluded."
        />
        <div className="max-h-80 overflow-y-auto">
          {events.map((e) => (
            <div
              key={e.id}
              className="flex items-center justify-between gap-4 border-t border-slate-100 px-5 py-3"
            >
              <div>
                <p className="text-xs font-medium">{e.action}</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {e.actor || "System"}
                </p>
              </div>
              <time className="text-[10px] text-slate-400">
                {new Date(e.createdAt).toLocaleString()}
              </time>
            </div>
          ))}
        </div>
      </Card>
      <Modal
        open={open}
        onClose={() => {
          if (!busy) {
            setOpen(false);
            setPassword("");
          }
        }}
        title="Create an account"
        subtitle="Access is enforced by the server."
      >
        <form onSubmit={submit} className="space-y-4">
          <Input
            label="Full name"
            required
            maxLength={200}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Email address"
            type="email"
            autoComplete="off"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Select
            label="Role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value as Role);
              setProfileId("");
            }}
            options={[
              { value: "doctor", label: "Doctor" },
              { value: "patient", label: "Patient" },
              { value: "admin", label: "Administrator" },
            ]}
          />
          {role !== "admin" && (
            <Select
              label="Linked profile"
              required
              value={profileId}
              onChange={(e) => setProfileId(e.target.value)}
              options={[
                { value: "", label: "Choose a profile" },
                ...(role === "doctor" ? doctors : patients).map((p) => ({
                  value: p.id,
                  label: p.name + " · " + p.id.slice(0, 8),
                })),
              ]}
            />
          )}
          <Input
            label="Initial password"
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helperText="Use at least 12 characters."
          />
          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "Creating…" : "Create account"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
