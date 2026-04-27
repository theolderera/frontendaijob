"use client";

import { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Bell,
  ShieldCheck,
  UploadCloud,
  UserCircle2,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuthStore } from "@/src/store/useAuthStore";
import api from "@/src/lib/axios";
import { toast } from "sonner";
import { useUploadImageMutation } from "@/src/hooks/usePost";
import {
  useProfileQuery,
  useAddProfileMutation,
  useUpdateProfileMutation,
} from "@/src/hooks/useProfileQueries";

export default function SettingsPage() {
  const authUser = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  // ── Account ──────────────────────────────────────────────────────────────
  const [fullName, setFullName] = useState(authUser?.fullName ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveAccount = async () => {
    if (!authUser) return;
    setSaving(true);
    try {
      const { data } = await api.patch(`/User/${authUser.id}`, { fullName });
      setUser({ ...authUser, fullName: data.fullName ?? fullName });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      toast.success("Маълумот сабт шуд");
    } catch {
      toast.error("Хатогӣ ҳангоми сабт");
    } finally {
      setSaving(false);
    }
  };

  // ── Avatar upload ─────────────────────────────────────────────────────────
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = useUploadImageMutation();
  const { data: profile } = useProfileQuery(authUser?.id);
  const addProfileMutation = useAddProfileMutation();
  const updateProfileMutation = useUpdateProfileMutation();

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authUser) return;
    uploadMutation.mutate(file, {
      onSuccess: async (res) => {
        const avatarUrl = res?.url;
        if (!avatarUrl) return;
        if (profile?.id) {
          await updateProfileMutation.mutateAsync({ id: profile.id, payload: { avatarUrl } });
        } else {
          await addProfileMutation.mutateAsync({ userId: authUser.id, avatarUrl });
        }
        toast.success("Акси профил нав шуд");
      },
      onError: () => toast.error("Акс боргузор нашуд"),
    });
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  };

  // ── CV (file-only UI — backend CV storage endpoint not yet available) ─────
  const cvInputRef = useRef<HTMLInputElement>(null);
  const [cvFileName, setCvFileName] = useState<string | null>(null);

  const handleCvSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCvFileName(file.name);
    toast.info(`CV интихоб шуд: ${file.name}`);
  };

  // ── Password change (sends forgot-password email) ─────────────────────────
  const [showPwForm, setShowPwForm] = useState(false);
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);

  const handleChangePassword = async () => {
    if (!newPw || newPw !== confirmPw) {
      toast.error("Пароли нав мувофиқат намекунад");
      return;
    }
    if (newPw.length < 6) {
      toast.error("Парол ҳадди ақал 6 аломат бошад");
      return;
    }
    setPwSaving(true);
    try {
      await api.post("/Auth/forgot-password", { email: authUser?.email });
      setShowPwForm(false);
      setNewPw("");
      setConfirmPw("");
      toast.success("Пайванди иваз кардани парол ба email фиристода шуд");
    } catch {
      toast.error("Хатогӣ ҳангоми иваз кардани парол");
    } finally {
      setPwSaving(false);
    }
  };

  // ── Notifications toggles ─────────────────────────────────────────────────
  const [emailNotif, setEmailNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground mb-6">Танзимот</h1>

      {/* Account Settings */}
      <Card className="aj-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCircle2 size={18} /> Танзимоти ҳисоб
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Номи пурра</label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Номи пурра"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <Input value={authUser?.email ?? ""} disabled />
            </div>
          </div>
          <Button
            onClick={handleSaveAccount}
            disabled={saving || !fullName.trim()}
            className="bg-primary hover:bg-primary/90 text-white font-bold rounded-xl px-6"
          >
            {saving ? (
              <><Loader2 size={14} className="animate-spin mr-2" /> Сабт шуда истодааст...</>
            ) : saved ? (
              <><CheckCircle2 size={14} className="mr-2" /> Сабт шуд!</>
            ) : (
              "Сабт кардан"
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Media Uploads */}
      <Card className="aj-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UploadCloud size={18} /> Боргузорӣ
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar */}
          <div className="flex items-center justify-between border-b border-border/60 pb-4">
            <div>
              <h4 className="font-medium">Акси профил</h4>
              <p className="text-sm text-muted-foreground">Аксро аз профили худ иваз кунед</p>
              {profile?.avatarUrl && (
                <p className="text-xs text-emerald-600 mt-1">✓ Акс мавҷуд аст</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {uploadMutation.isPending && (
                <Loader2 size={16} className="animate-spin text-primary" />
              )}
              <Button
                variant="outline"
                onClick={() => avatarInputRef.current?.click()}
                disabled={uploadMutation.isPending}
              >
                Интихоб кунед
              </Button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                title="Акси профилро интихоб кунед"
                aria-label="Акси профилро интихоб кунед"
                onChange={handleAvatarUpload}
              />
            </div>
          </div>

          {/* CV */}
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">CV / Резюме</h4>
              <p className="text-sm text-muted-foreground">PDF ё DOCX барои таҳлили AI</p>
              {cvFileName && (
                <p className="text-xs text-emerald-600 mt-1">✓ {cvFileName}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => cvInputRef.current?.click()}>
                Интихоб кунед
              </Button>
              <input
                ref={cvInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                title="CV файлро интихоб кунед"
                aria-label="CV файлро интихоб кунед"
                onChange={handleCvSelect}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="aj-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell size={18} /> Огоҳинамоҳо
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-sm">Огоҳинамоҳои email</p>
              <p className="text-xs text-muted-foreground">Паёмҳои нав ва дархостҳо</p>
            </div>
            <button
              type="button"
              aria-label="Email огоҳинамоҳоро фаъол/хомӯш кунед"
              onClick={() => {
                setEmailNotif((v) => !v);
                toast.success(emailNotif ? "Email огоҳиҳо хомӯш шуд" : "Email огоҳиҳо фаъол шуд");
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${emailNotif ? "bg-primary" : "bg-muted"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${emailNotif ? "translate-x-6" : "translate-x-1"}`}
              />
            </button>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-sm">Огоҳинамоҳои push</p>
              <p className="text-xs text-muted-foreground">Огоҳиҳои дохилии барнома</p>
            </div>
            <button
              type="button"
              aria-label="Push огоҳинамоҳоро фаъол/хомӯш кунед"
              onClick={() => {
                setPushNotif((v) => !v);
                toast.success(pushNotif ? "Push огоҳиҳо хомӯш шуд" : "Push огоҳиҳо фаъол шуд");
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${pushNotif ? "bg-primary" : "bg-muted"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${pushNotif ? "translate-x-6" : "translate-x-1"}`}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="aj-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck size={18} /> Амнияти ҳисоб
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!showPwForm ? (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Навсозии парол ва таъмини дастрасии бехатар.
              </p>
              <Button variant="outline" onClick={() => setShowPwForm(true)}>
                Иваз кардани парол
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">Пароли нав</label>
                <div className="relative">
                  <Input
                    type={showPw ? "text" : "password"}
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    placeholder="Ҳадди ақал 6 аломат"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPw((v) => !v)}
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Тасдиқи парол
                </label>
                <Input
                  type={showPw ? "text" : "password"}
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder="Паролро такрор кунед"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  onClick={handleChangePassword}
                  disabled={pwSaving || !newPw || !confirmPw}
                  className="bg-primary hover:bg-primary/90 text-white font-bold rounded-xl px-6"
                >
                  {pwSaving ? (
                    <><Loader2 size={14} className="animate-spin mr-2" /> Ирсол...</>
                  ) : (
                    "Ирсол кардан"
                  )}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowPwForm(false);
                    setNewPw("");
                    setConfirmPw("");
                  }}
                >
                  Бекор
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
