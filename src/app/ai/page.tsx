"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/src/store/useAuthStore";
import { parseApiError } from "@/src/lib/api-helpers";
import { useRouter } from "next/navigation";
import {
  useAiAskMutation,
  useAiAnalyzeCvMutation,
  useAiSkillGapQuery,
  useAiImproveJobMutation,
  useAiDraftCoverLetterMutation,
  useAiDraftMessageMutation,
} from "@/src/hooks/useAi";
import {
  Loader2,
  MessageSquare,
  FileText,
  Target,
  Mail,
  Wand2,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/src/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

export default function AiHubPage() {
  const userId = useAuthStore((s) => s.user?.id);
  const [activeTool, setActiveTool] = useState<
    "ask" | "cv" | "skillGap" | "coverLetter" | "message" | "improveJob" | null
  >(null);

  const [askPrompt, setAskPrompt] = useState("");
  const [cvText, setCvText] = useState("");
  const [skillGapJobId, setSkillGapJobId] = useState("");
  const [coverLetterJobId, setCoverLetterJobId] = useState("");
  const [coverTone, setCoverTone] = useState("professional");
  const [coverContext, setCoverContext] = useState("");
  const [msgJobId, setMsgJobId] = useState("");
  const [msgRecipient, setMsgRecipient] = useState("");
  const [msgPurpose, setMsgPurpose] = useState("");
  const [msgTone, setMsgTone] = useState("professional");
  const [msgContext, setMsgContext] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobLocation, setJobLocation] = useState("");
  const [jobExperience, setJobExperience] = useState("2");

  const normalizedUserId = useMemo(() => Number(userId || 0), [userId]);
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();

  // Use the new hooks
  const askMutation = useAiAskMutation({
    onError: (error: any) => {
      const apiErrorMessage = parseApiError(error);
      const rawErrorData = error?.response?.data;

      if (apiErrorMessage === "PROFANE_CONTENT_DETECTED" || rawErrorData?.message === "PROFANE_CONTENT_DETECTED") {
        const displayError = rawErrorData?.error || "ДАШНОМ МАНЪ АСТ!";
        
        toast.error(displayError, {
          duration: 3000,
          description: "Шумо пас аз 5 сония аз система хориҷ карда мешавед...",
        });
        
        setTimeout(() => {
          logout();
          router.replace("/login");
        }, 5000);
      } else {
        toast.error(apiErrorMessage);
      }
    },
  });
  const analyzeCvMutation = useAiAnalyzeCvMutation();
  const improveJobMutation = useAiImproveJobMutation();
  const coverLetterMutation = useAiDraftCoverLetterMutation();
  const draftMessageMutation = useAiDraftMessageMutation();

  const skillGapQuery = useAiSkillGapQuery(
    activeTool === "skillGap" ? normalizedUserId : undefined,
    skillGapJobId ? Number(skillGapJobId) : undefined,
  );

  const userIdMissing = !normalizedUserId;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Нусхабардорӣ шуд!");
  };

  const renderResult = (data: any) => {
    if (!data) return null;
    const text =
      typeof data === "string"
        ? data
        : data.answer ??
          data.coverLetter ??
          data.message ??
          data.improvedDescription ??
          data.summary
        ? data.answer ??
          data.coverLetter ??
          data.message ??
          data.improvedDescription ??
          data.summary
        : JSON.stringify(data, null, 2);

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 p-6 bg-primary/[0.03] border border-primary/20 rounded-3xl relative group"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles size={16} className="animate-pulse" />
            <span className="text-xs font-black uppercase tracking-widest">
              Ҷавоби AI-Agent
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => copyToClipboard(text)}
            className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <RefreshCw size={14} />
          </Button>
        </div>
        <div className="text-base leading-relaxed text-foreground/90 whitespace-pre-wrap font-medium">
          {text}
        </div>
        {data.skills && data.skills.length > 0 && (
          <div className="mt-4 pt-4 border-t border-primary/10 flex flex-wrap gap-2">
            {data.skills.map((skill: string) => (
              <span
                key={skill}
                className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-10">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
          <Sparkles size={14} className="animate-pulse" />
          <span className="text-xs font-black uppercase tracking-widest">
            AI Hub Premium
          </span>
        </div>
        <h1 className="text-4xl lg:text-5xl font-black text-foreground tracking-tight">
          Маркази Интеллекти Суръӣ
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl font-medium">
          Бо истифода аз воситаҳои AI касбияти худро ба сатҳи нав бардоред.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            id: "ask",
            title: "AI Саволу Ҷавоб",
            desc: "Ба ҳама саволҳои худ ҷавоби дақиқ гиред.",
            icon: MessageSquare,
            color: "text-blue-500",
            bg: "bg-blue-50",
          },
          {
            id: "cv",
            title: "Таҳлили CV",
            desc: "AI резюмеи шуморо таҳлил ва беҳтар мекунад.",
            icon: FileText,
            color: "text-purple-500",
            bg: "bg-purple-50",
          },
          {
            id: "skillGap",
            title: "Муқоисаи Маҳорат",
            desc: "Маҳорати худро бо талаботи кор муқоиса кунед.",
            icon: Target,
            color: "text-orange-500",
            bg: "bg-orange-50",
          },
          {
            id: "coverLetter",
            title: "Cover Letter",
            desc: "Эҷоди мактуби касбӣ барои кордиҳанда.",
            icon: Mail,
            color: "text-emerald-500",
            bg: "bg-emerald-50",
          },
          {
            id: "message",
            title: "Паёми Касбӣ",
            desc: "Паёмҳои таъсирбахш барои шабакасозӣ.",
            icon: Send,
            color: "text-pink-500",
            bg: "bg-pink-50",
          },
          {
            id: "improveJob",
            title: "Такмили Вакансия",
            desc: "Мавқеи кориро ҷолибтар ва касбӣ кунед.",
            icon: Wand2,
            color: "text-amber-500",
            bg: "bg-amber-50",
          },
        ].map((tool) => (
          <Card
            key={tool.id}
            className={cn(
              "group cursor-pointer border-none shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-300",
              activeTool === tool.id
                ? "ring-2 ring-primary bg-primary/[0.02]"
                : "bg-card",
            )}
            onClick={() => setActiveTool(tool.id as any)}
          >
            <CardHeader>
              <div
                className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center mb-2 transition-transform group-hover:scale-110",
                  tool.bg,
                )}
              >
                <tool.icon className={tool.color} size={24} />
              </div>
              <CardTitle className="text-xl font-black">{tool.title}</CardTitle>
              <CardDescription className="font-medium">
                {tool.desc}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTool && (
          <motion.div
            key={activeTool}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-12"
          >
            <Card className="aj-card overflow-hidden border-none shadow-2xl">
              <div className="p-1 bg-linear-to-r from-primary/20 via-primary/5 to-transparent" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7 text-white">
                <div className="space-y-1">
                  <CardTitle className="text-3xl font-black text-foreground">
                    {activeTool.toUpperCase()}
                  </CardTitle>
                  <CardDescription className="text-base font-medium">
                    Лутфан маълумоти лозимаро ворид кунед.
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setActiveTool(null)}
                  className="rounded-full"
                >
                  <RefreshCw size={18} className="text-muted-foreground" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                {activeTool === "ask" && (
                  <div className="space-y-4">
                    <textarea
                      value={askPrompt}
                      onChange={(e) => setAskPrompt(e.target.value)}
                      rows={4}
                      className="aj-input min-h-[120px] resize-none w-full p-4 rounded-2xl text-lg"
                      placeholder="Масалан: Чӣ тавр профили худро пурра кунам?"
                    />
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {[
                        "AI-JOB чист?",
                        "Чӣ тавр кор ёбам?",
                        "Ивази акси профил",
                        "Танзимоти огоҳинома",
                        "Tech Stack",
                      ].map((q) => (
                        <button
                          key={q}
                          onClick={() => {
                            setAskPrompt(q);
                            askMutation.mutate(q);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-xs font-bold border border-transparent hover:border-primary/20"
                        >
                          {q}
                        </button>
                      ))}
                    </div>

                    <Button
                      className="w-full h-14 rounded-2xl font-black text-lg shadow-xl shadow-primary/20 transition-all hover:-translate-y-1 hover:shadow-2xl active:scale-[0.98]"
                      onClick={() => askMutation.mutate(askPrompt)}
                      disabled={
                        askMutation.isPending ||
                        !askPrompt.trim() ||
                        userIdMissing
                      }
                    >
                      {askMutation.isPending ? (
                        <Loader2 className="animate-spin mr-2" />
                      ) : (
                        <Send size={20} className="mr-2" />
                      )}
                      {askMutation.isPending
                        ? "Дар ҳоли ҷустуҷӯ..."
                        : "Пурсидан аз Agent"}
                    </Button>
                    {renderResult(askMutation.data)}
                  </div>
                )}

                {activeTool === "cv" && (
                  <div className="space-y-4">
                    <textarea
                      value={cvText}
                      onChange={(e) => setCvText(e.target.value)}
                      rows={8}
                      className="aj-input min-h-[200px] resize-none w-full p-[10px] rounded-[10px]"
                      placeholder="Матни резюмеи худро дар ин ҷо нусхабардорӣ кунед..."
                    />
                    <Button
                      className="w-full h-12 rounded-2xl font-black text-base shadow-lg shadow-primary/20"
                      onClick={() =>
                        analyzeCvMutation.mutate({
                          userId: normalizedUserId,
                          cvText,
                        })
                      }
                      disabled={
                        analyzeCvMutation.isPending ||
                        !cvText.trim() ||
                        userIdMissing
                      }
                    >
                      {analyzeCvMutation.isPending ? (
                        <Loader2 className="animate-spin mr-2" />
                      ) : (
                        <FileText size={18} className="mr-2" />
                      )}
                      {analyzeCvMutation.isPending
                        ? "Дар ҳоли таҳлил..."
                        : "Таҳлили касбӣ"}
                    </Button>
                    {renderResult(analyzeCvMutation.data)}
                  </div>
                )}

                {activeTool === "skillGap" && (
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <Input
                        value={skillGapJobId}
                        onChange={(e) => setSkillGapJobId(e.target.value)}
                        placeholder="ID-и вакансияро ворид кунед"
                        className="aj-input h-12"
                      />
                      <Button
                        className="h-12 px-8 rounded-2xl font-black"
                        onClick={() => skillGapQuery.refetch()}
                        disabled={
                          skillGapQuery.isFetching ||
                          !skillGapJobId.trim() ||
                          userIdMissing
                        }
                      >
                        {skillGapQuery.isFetching ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          "Муқоиса"
                        )}
                      </Button>
                    </div>
                    {skillGapQuery.isLoading && (
                      <div className="flex justify-center p-12">
                        <Loader2 className="animate-spin text-primary w-10 h-10" />
                      </div>
                    )}
                    {renderResult(skillGapQuery.data)}
                  </div>
                )}

                {activeTool === "coverLetter" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        value={coverLetterJobId}
                        onChange={(e) => setCoverLetterJobId(e.target.value)}
                        placeholder="Job ID"
                        className="aj-input h-12"
                      />
                      <Input
                        value={coverTone}
                        onChange={(e) => setCoverTone(e.target.value)}
                        placeholder="Оҳанг (Касбӣ/Дӯстона)"
                        className="aj-input h-12"
                      />
                    </div>
                    <textarea
                      value={coverContext}
                      onChange={(e) => setCoverContext(e.target.value)}
                      className="aj-input min-h-[100px] resize-none"
                      placeholder="Маълумоти иловагӣ..."
                    />
                    <Button
                      className="w-full h-12 rounded-2xl font-black"
                      onClick={() =>
                        coverLetterMutation.mutate({
                          userId: normalizedUserId,
                          jobId: Number(coverLetterJobId),
                          tone: coverTone,
                          extraContext: coverContext,
                        })
                      }
                      disabled={
                        coverLetterMutation.isPending || !coverLetterJobId
                      }
                    >
                      Эҷоди Cover Letter
                    </Button>
                    {renderResult(coverLetterMutation.data)}
                  </div>
                )}

                {activeTool === "message" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        value={msgRecipient}
                        onChange={(e) => setMsgRecipient(e.target.value)}
                        placeholder="Номи қабулкунанда"
                        className="aj-input h-12"
                      />
                      <Input
                        value={msgPurpose}
                        onChange={(e) => setMsgPurpose(e.target.value)}
                        placeholder="Ҳадаф"
                        className="aj-input h-12"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        value={msgTone}
                        onChange={(e) => setMsgTone(e.target.value)}
                        placeholder="Оҳанг"
                        className="aj-input h-12"
                      />
                      <Input
                        value={msgJobId}
                        onChange={(e) => setMsgJobId(e.target.value)}
                        placeholder="ID-и кор (ихтиёрӣ)"
                        className="aj-input h-12"
                      />
                    </div>
                    <textarea
                      value={msgContext}
                      onChange={(e) => setMsgContext(e.target.value)}
                      className="aj-input min-h-[100px] resize-none"
                      placeholder="Маълумоти иловагӣ..."
                    />
                    <Button
                      className="w-full h-12 rounded-2xl font-black"
                      onClick={() =>
                        draftMessageMutation.mutate({
                          userId: normalizedUserId,
                          jobId: msgJobId ? Number(msgJobId) : null,
                          recipientName: msgRecipient,
                          purpose: msgPurpose,
                          tone: msgTone,
                          extraContext: msgContext,
                        })
                      }
                      disabled={draftMessageMutation.isPending}
                    >
                      Сохтани паём
                    </Button>
                    {renderResult(draftMessageMutation.data)}
                  </div>
                )}

                {activeTool === "improveJob" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <Input
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        placeholder="Унвони кор"
                        className="aj-input h-12"
                      />
                      <Input
                        value={jobLocation}
                        onChange={(e) => setJobLocation(e.target.value)}
                        placeholder="Ҷойгиршавӣ"
                        className="aj-input h-12"
                      />
                      <Input
                        value={jobExperience}
                        onChange={(e) => setJobExperience(e.target.value)}
                        placeholder="Собиқа (сол)"
                        className="aj-input h-12"
                      />
                    </div>
                    <textarea
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      className="aj-input min-h-[150px] resize-none"
                      placeholder="Тавсифи ибтидоии кор..."
                    />
                    <Button
                      className="w-full h-12 rounded-2xl font-black"
                      onClick={() =>
                        improveJobMutation.mutate({
                          title: jobTitle,
                          description: jobDescription,
                          location: jobLocation,
                          experienceRequired: Number(jobExperience),
                        })
                      }
                      disabled={improveJobMutation.isPending}
                    >
                      Такмил додани вакансия
                    </Button>
                    {renderResult(improveJobMutation.data)}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
