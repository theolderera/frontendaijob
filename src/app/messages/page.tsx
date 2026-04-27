"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useAuthStore } from "@/src/store/useAuthStore";
import {
  useConversationsQuery,
  useMessagesQuery,
  useSendMessageMutation,
  useCreateConversationMutation,
  useDeleteConversationMutation,
  useDeleteMessageMutation,
  useUserDirectoryQuery,
  Conversation,
  Message,
  UserDirectory,
} from "@/src/hooks/useMessagesQueries";
import {
  MessageCircle,
  Send,
  Search,
  Plus,
  X,
  Trash2,
  RefreshCw,
  AlertTriangle,
  ChevronLeft,
  Smile,
  Paperclip,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useUploadImageMutation } from "@/src/hooks/usePost";

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatTime(dateStr: string | null) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (isToday)
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function getInitials(name: string | null | undefined) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getOtherUserId(conv: Conversation, myId: number) {
  return conv.user1Id === myId ? conv.user2Id : conv.user1Id;
}

// ── Avatar component ──────────────────────────────────────────────────────────

function Avatar({
  name,
  size = "md",
}: {
  name?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const sz =
    size === "sm"
      ? "w-8 h-8 text-xs"
      : size === "lg"
        ? "w-14 h-14 text-base"
        : "w-10 h-10 text-sm";
  const colors = [
    "bg-emerald-500",
    "bg-blue-500",
    "bg-purple-500",
    "bg-orange-500",
    "bg-pink-500",
  ];
  const colorIdx = (name?.charCodeAt(0) ?? 0) % colors.length;
  return (
    <div
      className={`${sz} ${colors[colorIdx]} rounded-full flex items-center justify-center text-white font-semibold shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}

// ── Confirm Modal ─────────────────────────────────────────────────────────────

function ConfirmModal({
  title,
  description,
  confirmLabel = "Тасдиқ",
  cancelLabel = "Бекор",
  variant = "danger",
  onConfirm,
  onCancel,
}: {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const confirmBtnClass =
    variant === "danger"
      ? "bg-red-500 hover:bg-red-600 text-white"
      : "bg-amber-500 hover:bg-amber-600 text-white";

  const iconBgClass =
    variant === "danger"
      ? "bg-red-50 text-red-500"
      : "bg-amber-50 text-amber-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
      <div
        className="bg-white dark:bg-card border dark:border-border rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon + Title */}
        <div className="flex flex-col items-center px-6 pt-7 pb-4 text-center gap-3">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${iconBgClass}`}
          >
            <AlertTriangle size={22} />
          </div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          {description && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Divider */}
        <div className="h-px bg-border mx-0" />

        {/* Actions */}
        <div className="flex divide-x divide-border">
          <button
            onClick={onCancel}
            className="flex-1 py-3.5 text-sm font-medium text-muted-foreground hover:bg-muted/50 transition"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 py-3.5 text-sm font-medium transition ${confirmBtnClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── useConfirm hook ───────────────────────────────────────────────────────────

type ConfirmOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
};

function useConfirm() {
  const [state, setState] = useState<{
    open: boolean;
    options: ConfirmOptions;
    resolve: (value: boolean) => void;
  } | null>(null);

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setState({ open: true, options, resolve });
    });
  }, []);

  const handleConfirm = () => {
    state?.resolve(true);
    setState(null);
  };

  const handleCancel = () => {
    state?.resolve(false);
    setState(null);
  };

  const modal = state?.open ? (
    <ConfirmModal
      {...state.options}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  ) : null;

  return { confirm, modal };
}

// ── New Conversation Modal ────────────────────────────────────────────────────

function NewConversationModal({
  users,
  myId,
  onClose,
  onCreate,
}: {
  users: UserDirectory[];
  myId: number;
  onClose: () => void;
  onCreate: (userId: number) => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = users.filter(
    (u) =>
      u.id !== myId &&
      (u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase()) ||
        u.userName?.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white dark:bg-card border dark:border-border rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b dark:border-border">
          <h2 className="text-lg font-bold text-foreground">Сӯҳбати нав</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center transition"
            title="Пӯшидан"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-4 border-b dark:border-border">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ҷустуҷӯи корбар..."
              className="w-full pl-9 pr-4 py-2 border border-input bg-transparent rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-foreground"
            />
          </div>
        </div>
        <div className="max-h-72 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">
              Корбаре ёфт нашуд
            </p>
          ) : (
            filtered.map((u) => (
              <button
                key={u.id}
                onClick={() => onCreate(u.id)}
                className="w-full flex items-center gap-3 px-5 py-3 hover:bg-muted/50 transition text-left"
              >
                <Avatar name={u.fullName || u.userName} />
                <div className="min-w-0">
                  <p className="font-medium text-foreground text-sm truncate">
                    {u.fullName || u.userName || "Корбари номаълум"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {u.email}
                  </p>
                </div>
                <span className="ml-auto text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full shrink-0">
                  {u.role}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function MessagesPage() {
  const userId = useAuthStore((s) => s.user?.id);
  const myId = Number(userId);

  const [selectedConvId, setSelectedConvId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");
  const [convSearch, setConvSearch] = useState("");
  const [showNewConv, setShowNewConv] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isStickerPickerOpen, setIsStickerPickerOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [activeReactionMsgId, setActiveReactionMsgId] = useState<number | null>(null);
  const [messageReactions, setMessageReactions] = useState<Record<number, string[]>>({});

  // Confirm modal hook
  const { confirm, modal: confirmModal } = useConfirm();

  // Queries
  const { data: conversations = [], isLoading: convsLoading } =
    useConversationsQuery();
  const { data: messages = [], isLoading: msgsLoading } =
    useMessagesQuery(selectedConvId);
  const { data: users = [] } = useUserDirectoryQuery();

  // Mutations
  const sendMutation = useSendMessageMutation();
  const uploadMutation = useUploadImageMutation();
  const createConvMutation = useCreateConversationMutation();
  const deleteConvMutation = useDeleteConversationMutation();
  const deleteMsgMutation = useDeleteMessageMutation();

  // Маълумоти сӯҳбати интихобшуда
  const selectedConv =
    conversations.find((c) => c.id === selectedConvId) ?? null;
  const otherUserId = selectedConv ? getOtherUserId(selectedConv, myId) : null;
  const otherUser = users.find((u) => u.id === otherUserId);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when conversation selected
  useEffect(() => {
    if (selectedConvId) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [selectedConvId]);

  // Auto-select first conversation
  useEffect(() => {
    // Only auto-select on desktop, so mobile users aren't trapped in chat view
    if (!selectedConvId && conversations.length > 0) {
      if (typeof window !== "undefined" && window.innerWidth >= 768) {
        // Use a small delay or check to avoid cascading render lint error
        const timer = setTimeout(() => {
          setSelectedConvId(conversations[0].id);
        }, 0);
        return () => clearTimeout(timer);
      }
    }
  }, [conversations, selectedConvId]);

  // Filter conversations by search
  const filteredConvs = conversations.filter((c) => {
    const otherId = getOtherUserId(c, myId);
    const other = users.find((u) => u.id === otherId);
    const name =
      other?.fullName ||
      other?.userName ||
      other?.email ||
      `Корбар #${otherId}`;
    return name.toLowerCase().includes(convSearch.toLowerCase());
  });

  // Send message
  const handleSend = useCallback(() => {
    const content = messageText.trim();
    if (!content || !selectedConvId) return;
    sendMutation.mutate(
      { conversationId: selectedConvId, content },
      {
        onSuccess: () => setMessageText(""),
      },
    );
  }, [messageText, selectedConvId, sendMutation]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Create conversation
  const handleCreateConv = (otherUserId: number) => {
    createConvMutation.mutate(otherUserId, {
      onSuccess: (conv) => {
        setShowNewConv(false);
        if (conv?.id) setSelectedConvId(conv.id);
      },
    });
  };

  // Get display name for other user in conversation
  const getConvName = (conv: Conversation) => {
    const otherId = getOtherUserId(conv, myId);
    const other = users.find((u) => u.id === otherId);
    return (
      other?.fullName || other?.userName || other?.email || `Корбар #${otherId}`
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedConvId) return;

    try {
      setIsUploading(true);
      const result = await uploadMutation.mutateAsync(file);
      const url = result?.url ?? null;
      
      if (url) {
        sendMutation.mutate({ conversationId: selectedConvId, content: url });
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const sendSticker = (url: string) => {
    if (!selectedConvId) return;
    sendMutation.mutate({ conversationId: selectedConvId, content: `STK:${url}` });
    setIsStickerPickerOpen(false);
  };

  const handleReact = (messageId: number, stickerUrl: string) => {
    setMessageReactions(prev => {
      const current = prev[messageId] || [];
      if (current.includes(stickerUrl)) {
        return { ...prev, [messageId]: current.filter(s => s !== stickerUrl) };
      }
      return { ...prev, [messageId]: [...current, stickerUrl] };
    });
    setActiveReactionMsgId(null);
  };

  const isImageUrl = (url: string) => /\.(jpg|jpeg|png|gif|webp)$/i.test(url) || url.startsWith("blob:");
  const isVideoUrl = (url: string) => /\.(mp4|webm|ogg)$/i.test(url);
  const isSticker = (content: string) => content.startsWith("STK:");

  const STICKERS = [
    "https://fonts.gstatic.com/s/e/notoemoji/latest/1f600/512.gif",
    "https://fonts.gstatic.com/s/e/notoemoji/latest/1f60d/512.gif",
    "https://fonts.gstatic.com/s/e/notoemoji/latest/1f602/512.gif",
    "https://fonts.gstatic.com/s/e/notoemoji/latest/1f525/512.gif",
    "https://fonts.gstatic.com/s/e/notoemoji/latest/1f44d/512.gif",
    "https://fonts.gstatic.com/s/e/notoemoji/latest/1f680/512.gif",
    "https://fonts.gstatic.com/s/e/notoemoji/latest/1f4aa/512.gif",
    "https://fonts.gstatic.com/s/e/notoemoji/latest/1f389/512.gif",
  ];

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <>
      {confirmModal}

      {showNewConv && (
        <NewConversationModal
          users={users}
          myId={myId}
          onClose={() => setShowNewConv(false)}
          onCreate={handleCreateConv}
        />
      )}

      <div className="bg-white dark:bg-card md:rounded-2xl shadow-sm border border-gray-200 dark:border-border flex h-[calc(100dvh-120px)] md:h-[calc(100vh-96px)] overflow-hidden -mx-4 md:mx-0">
        {/* ── LEFT: Conversation List ── */}
        <div
          className={`w-full md:w-80 border-r border-gray-100 dark:border-border flex-col shrink-0 ${selectedConvId ? "hidden md:flex" : "flex"}`}
        >
          {/* Header */}
          <div className="p-4 border-b border-gray-100 dark:border-border">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-foreground">Messages</h2>
              <button
                onClick={() => setShowNewConv(true)}
                className="w-9 h-9 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 transition"
                title="Сӯҳбати нав"
              >
                <Plus size={18} />
              </button>
            </div>
            {/* Search */}
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                value={convSearch}
                onChange={(e) => setConvSearch(e.target.value)}
                placeholder="Ҷустуҷӯи паёмҳо..."
                className="w-full pl-8 pr-4 py-2 bg-muted/40 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-background text-foreground transition"
              />
            </div>
          </div>

          {/* Conversation list */}
          <div className="flex-1 overflow-y-auto">
            {convsLoading ? (
              <div className="flex items-center justify-center h-32">
                <RefreshCw
                  size={20}
                  className="text-muted-foreground animate-spin"
                />
              </div>
            ) : filteredConvs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground gap-3">
                <MessageCircle size={36} className="opacity-30" />
                <p className="text-sm">Сӯҳбате нест</p>
                <button
                  onClick={() => setShowNewConv(true)}
                  className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Сӯҳбат оғоз кунед
                </button>
              </div>
            ) : (
              filteredConvs.map((conv) => {
                const name = getConvName(conv);
                const otherId = getOtherUserId(conv, myId);
                const other = users.find((u) => u.id === otherId);
                const isActive = conv.id === selectedConvId;
                return (
                  <div
                    key={conv.id}
                    onClick={() => setSelectedConvId(conv.id)}
                    className={`group flex items-center gap-3 px-4 py-3 cursor-pointer transition border-b border-border/50 ${
                      isActive
                        ? "bg-emerald-500/10 border-l-4 border-l-emerald-500"
                        : "hover:bg-muted/40 border-l-4 border-l-transparent"
                    }`}
                  >
                    <Avatar name={other?.fullName || other?.userName} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-sm font-semibold truncate ${isActive ? "text-emerald-700 dark:text-emerald-400" : "text-foreground"}`}
                        >
                          {name}
                        </span>
                        <span className="text-xs text-muted-foreground shrink-0 ml-1">
                          {formatTime(conv.lastMessageAt)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-0.5">
                        <p className="text-xs text-muted-foreground truncate">
                          {conv.lastMessagePreview || "Паёмеро шурӯъ кунед..."}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="shrink-0 ml-1 w-5 h-5 bg-emerald-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Delete button */}
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        const confirmed = await confirm({
                          title: "Сӯҳбатро нест кунед?",
                          description:
                            "Ин амал баргашт надорад. Ҳамаи паёмҳои ин сӯҳбат нест мешаванд.",
                          confirmLabel: "Нест кун",
                          cancelLabel: "Бекор",
                          variant: "danger",
                        });
                        if (confirmed) {
                          deleteConvMutation.mutate(conv.id);
                          if (selectedConvId === conv.id)
                            setSelectedConvId(null);
                        }
                      }}
                      className="shrink-0 w-6 h-6 rounded-full hover:bg-red-500/10 flex items-center justify-center text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                      title="Нест кардани сӯҳбат"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ── RIGHT: Chat Window ── */}
        {selectedConvId && selectedConv ? (
          <div
            className={`flex-1 flex-col min-w-0 ${!selectedConvId ? "hidden md:flex" : "flex"}`}
          >
            <div className="px-3 md:px-5 py-3 border-b border-border bg-background flex items-center gap-2 md:gap-3 shadow-sm">
              <button
                onClick={() => setSelectedConvId(null)}
                className="md:hidden p-1 text-muted-foreground hover:bg-muted rounded-full shrink-0"
                title="Бозгашт"
              >
                <ChevronLeft size={24} />
              </button>
              <Avatar
                name={otherUser?.fullName || otherUser?.userName}
                size="md"
              />
              <div>
                <h3 className="font-semibold text-foreground">
                  {otherUser?.fullName ||
                    otherUser?.userName ||
                    otherUser?.email ||
                    `Корбар #${otherUserId}`}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {otherUser?.role === "Organization" ? "Ташкилот" : "Номзад"}
                </p>
              </div>
              <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
                <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                Онлайн
              </div>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-muted/10">
              {msgsLoading ? (
                <div className="flex items-center justify-center h-32">
                  <RefreshCw
                    size={20}
                    className="text-muted-foreground animate-spin"
                  />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
                  <MessageCircle size={48} className="opacity-20" />
                  <p className="text-sm">Паёме нест. Аввалин паёмро нависед!</p>
                </div>
              ) : (
                messages.map((msg: Message) => {
                  const isMe = msg.senderId === myId;
                  return (
                    <div
                      key={msg.id}
                      className={`group flex items-end gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}
                    >
                      {!isMe && (
                        <Avatar
                          name={otherUser?.fullName || otherUser?.userName}
                          size="sm"
                        />
                      )}
                      <div
                        className={`flex flex-col gap-1 max-w-[65%] ${isMe ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            isMe
                              ? "bg-emerald-600 text-white rounded-br-sm"
                              : "bg-card text-card-foreground border border-border shadow-sm rounded-bl-sm"
                          } ${isSticker(msg.content) ? "bg-transparent border-none shadow-none p-0" : ""}`}
                        >
                          {isSticker(msg.content) ? (
                            <img 
                              src={msg.content.replace("STK:", "")} 
                              alt="sticker" 
                              className="w-24 h-24 object-contain"
                            />
                          ) : isImageUrl(msg.content) ? (
                            <div className="space-y-2">
                              <img 
                                src={msg.content} 
                                alt="image" 
                                className="max-w-full rounded-lg cursor-pointer hover:opacity-90 transition"
                                onClick={() => window.open(msg.content, "_blank")}
                              />
                            </div>
                          ) : isVideoUrl(msg.content) ? (
                            <video 
                              src={msg.content} 
                              controls 
                              className="max-w-full rounded-lg"
                            />
                          ) : (
                            msg.content
                          )}

                          {/* Reactions Display */}
                          {messageReactions[msg.id]?.length > 0 && (
                            <div className={`mt-2 flex flex-wrap gap-1 ${isMe ? "justify-end" : "justify-start"}`}>
                              {messageReactions[msg.id].map((stk, idx) => (
                                <div 
                                  key={idx} 
                                  className="w-6 h-6 bg-white dark:bg-zinc-800 rounded-full p-0.5 shadow-sm border border-border/50 animate-in zoom-in-50 duration-300"
                                >
                                  <img src={stk} alt="reaction" className="w-full h-full object-contain" />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div
                          className={`flex items-center gap-2 ${isMe ? "flex-row-reverse" : ""}`}
                        >
                          <span className="text-xs text-muted-foreground">
                            {formatTime(msg.createdAt)}
                          </span>
                          
                          {/* Reaction Button */}
                          <div className="relative">
                            <button 
                              onClick={() => setActiveReactionMsgId(activeReactionMsgId === msg.id ? null : msg.id)}
                              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-muted rounded-full text-muted-foreground transition"
                              title="Иловаи реаксия"
                            >
                              <Smile size={12} />
                            </button>
                            
                            <AnimatePresence>
                              {activeReactionMsgId === msg.id && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: 5 }}
                                  className="absolute bottom-full mb-2 left-0 flex flex-row bg-white dark:bg-card border border-border p-1.5 rounded-full shadow-xl z-30 gap-1.5 items-center"
                                >
                                  {STICKERS.slice(0, 5).map((stk, idx) => (
                                    <button 
                                      key={idx}
                                      onClick={() => handleReact(msg.id, stk)}
                                      className="w-7 h-7 hover:scale-125 transition active:scale-95 shrink-0"
                                      title="Интихоби стикер"
                                    >
                                      <img src={stk} alt="react" className="w-full h-full" />
                                    </button>
                                  ))}
                                  <div className="w-px h-4 bg-border mx-0.5" />
                                  <button 
                                    onClick={() => setActiveReactionMsgId(null)}
                                    className="p-1 hover:bg-muted rounded-full"
                                    title="Пӯшидан"
                                  >
                                    <X size={12} />
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          {/* Delete message button (only own messages) */}
                          {isMe && (
                            <button
                              onClick={() =>
                                deleteMsgMutation.mutate({
                                  messageId: msg.id,
                                  conversationId: msg.conversationId,
                                })
                              }
                              className="opacity-0 group-hover:opacity-100 text-muted-foreground/50 hover:text-red-500 transition"
                              title="Нест кардани паём"
                            >
                              <Trash2 size={11} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message input */}
            <div className="px-4 py-3 border-t border-border bg-background pb-20 md:pb-3 relative">
              {/* Sticker Picker */}
              <AnimatePresence>
                {isStickerPickerOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute bottom-full left-4 mb-2 p-3 bg-white dark:bg-card border border-border rounded-2xl shadow-xl z-20 w-64"
                  >
                    <div className="flex items-center justify-between mb-2 px-1">
                      <span className="text-xs font-bold text-muted-foreground uppercase">Стикерҳо</span>
                      <button 
                        onClick={() => setIsStickerPickerOpen(false)}
                        title="Пӯшидан"
                        className="p-1 hover:bg-muted rounded-full transition"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {STICKERS.map((url, i) => (
                        <button 
                          key={i} 
                          onClick={() => sendSticker(url)}
                          className="hover:bg-muted p-1 rounded-lg transition"
                          title="Фиристодани стикер"
                        >
                          <img src={url} alt="sticker" className="w-full h-auto" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*,video/*"
                    onChange={handleFileUpload}
                    title="Интихоби файл"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground transition"
                    title="Замима кунед"
                  >
                    <Paperclip size={18} />
                  </button>
                  <button
                    onClick={() => setIsStickerPickerOpen(!isStickerPickerOpen)}
                    className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground transition"
                    title="Стикерҳо"
                  >
                    <Smile size={18} />
                  </button>
                </div>

                <div className="flex-1 flex items-center gap-2 bg-muted/30 border border-input rounded-2xl px-4 py-2 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition">
                  <input
                    ref={inputRef}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Паём нависед... (Enter — ирсол)"
                    className="flex-1 bg-transparent text-sm outline-none text-foreground placeholder:text-muted-foreground"
                    disabled={sendMutation.isPending || isUploading}
                  />
                  <button
                    onClick={handleSend}
                    disabled={(!messageText.trim() && !isUploading) || sendMutation.isPending || isUploading}
                    className="w-9 h-9 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-muted disabled:text-muted-foreground flex items-center justify-center text-white transition shrink-0"
                  >
                    {sendMutation.isPending || isUploading ? (
                      <RefreshCw size={15} className="animate-spin" />
                    ) : (
                      <Send size={15} />
                    )}
                  </button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1 pl-1">
                Enter — ирсол | Shift+Enter — хати нав
              </p>
            </div>
          </div>
        ) : (
          /* ── Empty state (Desktop only) ── */
          <div
            className={`flex-1 flex-col items-center justify-center text-muted-foreground gap-4 hidden md:flex`}
          >
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
              <MessageCircle size={48} className="opacity-30" />
            </div>
            <div className="text-center">
              <h3 className="font-semibold text-muted-foreground text-lg">
                Сӯҳбатро интихоб кунед
              </h3>
              <p className="text-sm mt-1">ё сӯҳбати нав оғоз кунед</p>
            </div>
            <button
              onClick={() => setShowNewConv(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-sm font-medium transition"
            >
              <Plus size={16} />
              Сӯҳбати нав
            </button>
          </div>
        )}
      </div>
    </>
  );
}
