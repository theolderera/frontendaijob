"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  ImagePlus,
  Loader2,
  MessageCircle,
  ThumbsUp,
  Send,
  MoreHorizontal,
  Share2,
  TrendingUp,
  MapPin,
  Clock,
  Sparkles,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Users,
} from "lucide-react";
import {
  useFeedQuery,
  useCreatePostMutation,
  useUploadImageMutation,
  useLikePostMutation,
  useRepostMutation,
  useDeletePostMutation,
  useCommentsQuery,
  useAddCommentMutation,
  PostFeedItem,
} from "@/src/hooks/usePost";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useProfileQuery } from "@/src/hooks/useProfileQueries";
import { useTranslations, useLocale } from "next-intl";

export default function FeedPage() {
  const [content, setContent] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = useTranslations("Feed");

  // Current user & profile
  const authUser = useAuthStore((s) => s.user);
  const { data: myProfile } = useProfileQuery(authUser?.id);

  // Helper to build full URL for images
  const getAvatarUrl = (url: string | undefined | null) => {
    if (!url) return null;
    return url.startsWith("http") ? url : `/${url}`;
  };

  const displayName = myProfile?.user?.fullName || authUser?.fullName || "AI-JOB User";
  const displayHeadline = myProfile?.headline || authUser?.role || "";
  const displayLocation = myProfile?.location || "";
  const avatarUrl = getAvatarUrl(myProfile?.avatarUrl);
  const initials = displayName.charAt(0).toUpperCase();

  // Mutations/Queries
  const { data: feedResponse, isLoading } = useFeedQuery();
  const createPostMutation = useCreatePostMutation();
  const uploadImageMutation = useUploadImageMutation();
  const likeMutation = useLikePostMutation();

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const posts: PostFeedItem[] = Array.isArray(feedResponse) ? feedResponse : [];

  // Calculate Pagination
  const totalPages = Math.ceil(posts.length / pageSize);
  const paginatedPosts = posts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreviewUrl(URL.createObjectURL(file));

    uploadImageMutation.mutate(file, {
      onSuccess: (res) => {
        setUploadedImageUrl(res?.url ?? null);
        toast.success(t("image_uploaded"));
      },
      onError: () => {
        setPreviewUrl(null);
        setUploadedImageUrl(null);
        toast.error(t("image_upload_error"));
      },
    });
  };

  const handleRemoveImage = () => {
    setPreviewUrl(null);
    setUploadedImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCreatePost = () => {
    if (!content.trim() && !uploadedImageUrl) return;

    createPostMutation.mutate(
      { content, imageUrl: uploadedImageUrl },
      {
        onSuccess: () => {
          setContent("");
          setPreviewUrl(null);
          setUploadedImageUrl(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
          toast.success(t("post_published"));
        },
        onError: () => {
          toast.error(t("post_publish_error"));
        },
      },
    );
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar: Real User Profile Summary */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6">
          <Link href={`/profile/${authUser?.id ?? "me"}`} className="block group">
            <div className="aj-card overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
              {/* Banner */}
              <div className="h-20 bg-gradient-to-r from-primary/80 to-accent/80 relative">
                {myProfile?.bannerUrl && (
                  <img
                    src={getAvatarUrl(myProfile.bannerUrl) || ""}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="px-5 pb-5 -mt-10 text-center">
                {/* Avatar */}
                <div className="inline-block p-1 bg-white dark:bg-card rounded-2xl shadow-xl mb-3">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-primary/10 flex items-center justify-center text-2xl font-black text-primary border-2 border-primary/5">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={displayName}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      initials
                    )}
                  </div>
                </div>

                {/* Name */}
                <h3 className="font-bold text-base text-foreground leading-tight group-hover:text-primary transition-colors">
                  {displayName}
                </h3>

                {/* Headline */}
                {displayHeadline && (
                  <p className="text-xs text-muted-foreground mt-1 mb-1 line-clamp-2">
                    {displayHeadline}
                  </p>
                )}

                {/* Location */}
                {displayLocation && (
                  <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mt-1 mb-3">
                    <MapPin size={11} className="text-primary" />
                    <span>{displayLocation}</span>
                  </div>
                )}

                {/* Stats */}
                <div className="border-t border-border pt-4 mt-3 space-y-2.5 text-left">
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Eye size={13} className="text-primary/70" />
                      {t("viewers")}
                    </span>
                    <span className="font-bold text-primary">124</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Users size={13} className="text-primary/70" />
                      {t("connections")}
                    </span>
                    <span className="font-bold text-primary">482</span>
                  </div>
                </div>
              </div>
            </div>
          </Link>

          <div className="aj-card p-6">
            <h4 className="font-bold text-sm mb-4 flex items-center gap-2">
              <TrendingUp size={16} className="text-primary" /> {t("trends")}
            </h4>
            <div className="space-y-4">
              {["#technology", "#jobs2024", "#ai_career", "#tajikistan"].map(
                (tag) => (
                  <div key={tag} className="group cursor-pointer">
                    <p className="text-sm font-bold group-hover:text-primary transition-colors">
                      {tag}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      1.2k {t("posts_count")}
                    </p>
                  </div>
                ),
              )}
            </div>
          </div>
        </aside>

        {/* Main Feed Content */}
        <main className="lg:col-span-6 space-y-6">
          {/* Create Post Section */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="aj-card p-4 md:p-5"
          >
            <div className="flex gap-3 md:gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-lg shrink-0">
                U
              </div>
              <div className="flex-1 space-y-4">
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={t("write_something")}
                  className="min-h-[100px] bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary/20 transition-all text-base rounded-xl resize-none py-3 px-4"
                />

                <AnimatePresence>
                  {previewUrl && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="relative rounded-2xl overflow-hidden group border border-border/50"
                    >
                      <img
                        src={previewUrl}
                        alt={t("preview")}
                        className="w-full h-auto max-h-80 object-cover"
                      />
                      {uploadImageMutation.isPending ? (
                        <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
                          <Loader2 className="w-8 h-8 animate-spin text-primary" />
                          <span className="text-sm font-medium">
                            {t("uploading")}
                          </span>
                        </div>
                      ) : (
                        <button
                          onClick={handleRemoveImage}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white backdrop-blur-md flex items-center justify-center hover:bg-black/70 transition-colors"
                        >
                          ✕
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <div className="flex items-center gap-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadImageMutation.isPending}
                      className="text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full px-4"
                    >
                      <ImagePlus className="w-4 h-4 mr-2" />
                      {t("image")}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full px-4"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      {t("ai_assistant")}
                    </Button>
                  </div>

                  <Button
                    onClick={handleCreatePost}
                    disabled={
                      createPostMutation.isPending ||
                      uploadImageMutation.isPending ||
                      (!content.trim() && !uploadedImageUrl)
                    }
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl px-6 h-10 shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
                  >
                    {createPostMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <div className="flex items-center gap-2">
                        {t("publish")} <Send size={16} />
                      </div>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Feed Divider / Sorting */}
          <div className="flex items-center gap-4 py-2">
            <div className="h-px bg-border flex-1" />
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              {t("latest")}
            </span>
            <div className="h-px bg-border flex-1" />
          </div>

          {/* Posts List */}
          <div className="space-y-6">
            {isLoading ? (
              // skeleton screen
              [1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="aj-card p-6 space-y-4 animate-shimmer bg-transparent shadow-none border-transparent"
                >
                  <div className="flex gap-4 opacity-50">
                    <div className="w-12 h-12 rounded-xl bg-muted" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-muted w-1/4 rounded" />
                      <div className="h-3 bg-muted w-1/6 rounded" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-muted w-full rounded" />
                    <div className="h-4 bg-muted w-full rounded" />
                    <div className="h-4 bg-muted w-3/4 rounded" />
                  </div>
                </div>
              ))
            ) : posts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20 px-6 aj-card"
              >
                <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                  <MessageCircle size={32} className="text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t("no_posts_yet")}</h3>
                <p className="text-muted-foreground">{t("be_first_share")}</p>
              </motion.div>
            ) : (
              <>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPage}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    {paginatedPosts.map((post, index) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        index={index}
                        onLike={() => likeMutation.mutate(post.id)}
                      />
                    ))}
                  </motion.div>
                </AnimatePresence>

                {/* Pagination UI */}
                {totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 pb-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handlePageChange(Math.max(1, currentPage - 1))
                      }
                      disabled={currentPage === 1}
                      className="rounded-xl border-primary/20 text-primary hover:bg-primary/5 font-bold h-10 px-4 transition-all active:scale-95 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      {t("prev")}
                    </Button>

                    <div className="flex items-center gap-2">
                      {Array.from({ length: totalPages }).map((_, i) => {
                        const pageNum = i + 1;
                        // Logic to show only a few page numbers if there are many
                        if (
                          totalPages > 7 &&
                          pageNum !== 1 &&
                          pageNum !== totalPages &&
                          Math.abs(pageNum - currentPage) > 1
                        ) {
                          if (Math.abs(pageNum - currentPage) === 2) {
                            return (
                              <span
                                key={pageNum}
                                className="text-muted-foreground"
                              >
                                ...
                              </span>
                            );
                          }
                          return null;
                        }

                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={cn(
                              "w-10 h-10 rounded-xl font-bold transition-all flex items-center justify-center",
                              currentPage === pageNum
                                ? "bg-primary text-white shadow-lg shadow-primary/20 scale-110"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground",
                            )}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handlePageChange(Math.min(totalPages, currentPage + 1))
                      }
                      disabled={currentPage === totalPages}
                      className="rounded-xl border-primary/20 text-primary hover:bg-primary/5 font-bold h-10 px-4 transition-all active:scale-95 disabled:opacity-40"
                    >
                      {t("next")}
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </main>

        {/* Right Sidebar: Recommendations & Footer Links */}
        <aside className="hidden xl:block lg:col-span-3 space-y-6">
          <div className="aj-card p-6">
            <h4 className="font-bold text-sm mb-4">{t("ai_job_news")}</h4>
            <div className="space-y-6">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center text-white shrink-0">
                  <Sparkles size={18} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold leading-tight">
                    {t("new_ai_version")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("resume_analysis_accurate")}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white shrink-0">
                  <MapPin size={18} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold leading-tight">
                    {t("jobs_near_you")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("thousands_vacancies")}
                  </p>
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full mt-6 rounded-xl border-primary/20 text-primary hover:bg-primary/5"
            >
              {t("view")}
            </Button>
          </div>

          <div className="px-4 text-[11px] text-muted-foreground flex flex-wrap gap-x-4 gap-y-2">
            <Link href="#" className="hover:text-primary hover:underline">
              {t("about_us")}
            </Link>
            <Link href="#" className="hover:text-primary hover:underline">
              {t("privacy")}
            </Link>
            <Link href="#" className="hover:text-primary hover:underline">
              {t("terms")}
            </Link>
            <Link href="#" className="hover:text-primary hover:underline">
              {t("ads")}
            </Link>
            <Link href="#" className="hover:text-primary hover:underline">
              {t("support")}
            </Link>
            <span>AI-JOB © 2024</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function PostCard({
  post,
  index,
  onLike,
}: {
  post: PostFeedItem;
  index: number;
  onLike: () => void;
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const currentUserId = useAuthStore((s) => s.user?.id);
  const locale = useLocale();
  const t = useTranslations("Feed");

  const getMediaUrl = (url: string | undefined | null) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return url.startsWith("/") ? url : `/${url}`;
  };

  const { data: comments, isLoading: isLoadingComments } = useCommentsQuery(
    post.id,
    showComments,
  );
  const addCommentMutation = useAddCommentMutation();
  const repostMutation = useRepostMutation();
  const deleteMutation = useDeletePostMutation();

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addCommentMutation.mutate(
      { postId: post.id, content: commentText },
      {
        onSuccess: () => {
          setCommentText("");
          toast.success(t("comment_added"));
        },
      },
    );
  };

  const handleRepost = () => {
    repostMutation.mutate(post.id, {
      onSuccess: () => toast.success(t("post_reposted")),
      onError: () => toast.error(t("repost_error")),
    });
  };

  const handleDelete = () => {
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    deleteMutation.mutate(post.id, {
      onSuccess: () => {
        toast.success(t("post_deleted"));
        setIsDeleteDialogOpen(false);
      },
      onError: () => {
        toast.error(t("post_delete_error") || "Error deleting post");
        setIsDeleteDialogOpen(false);
      },
    });
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="aj-card overflow-hidden group"
      >
        <div className="p-4 md:p-5">
          <div className="flex items-center justify-between mb-4">
            <Link
              href={`/profile/${post.userId}`}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div className="w-12 h-12 rounded-xl bg-muted border border-border/50 flex items-center justify-center font-bold text-primary overflow-hidden relative">
                {post.authorImageUrl ? (
                  <img
                    src={getMediaUrl(post.authorImageUrl)}
                    className="w-full h-full object-cover"
                    alt=""
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        `https://ui-avatars.com/api/?name=${post.authorName || `User+${post.userId}`}`;
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                    {(post.authorName || `User`).charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <h4 className="font-bold text-foreground leading-none mb-1">
                  {post.authorName || `${t("user")} #${post.userId}`}
                </h4>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock size={12} />
                  <span>
                    {new Date(post.createdAt).toLocaleDateString(locale === "en" ? "en-US" : "tg-TJ", {
                      day: "numeric",
                      month: "long",
                    })}
                  </span>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-1">
              {currentUserId === post.userId && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleDelete}
                  className="rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={18} />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                title="Settings"
                className="rounded-full text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal size={20} />
              </Button>
            </div>
          </div>

          <p className="text-foreground leading-relaxed whitespace-pre-wrap mb-5 font-medium">
            {post.content}
          </p>

          {post.imageUrl && (
            <div className="rounded-2xl overflow-hidden border border-border/50 mb-5 max-h-[500px] bg-muted/30">
              <img
                src={getMediaUrl(post.imageUrl)}
                alt=""
                className="w-full h-auto object-contain cursor-zoom-in hover:scale-[1.01] transition-transform duration-500"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-6">
              <button
                onClick={onLike}
                className={cn(
                  "flex items-center gap-2 text-sm font-semibold transition-all hover:scale-105 active:scale-90",
                  post.likedByMe
                    ? "text-primary"
                    : "text-muted-foreground hover:text-primary",
                )}
              >
                <div
                  className={cn(
                    "p-2 rounded-full transition-colors",
                    post.likedByMe
                      ? "bg-primary/10"
                      : "bg-transparent hover:bg-primary/5",
                  )}
                >
                  <ThumbsUp
                    size={18}
                    className={post.likedByMe ? "fill-primary" : ""}
                  />
                </div>
                <span>{post.likeCount || 0}</span>
              </button>

              <button
                onClick={() => setShowComments(!showComments)}
                className={cn(
                  "flex items-center gap-2 text-sm font-semibold transition-all hover:text-primary group/btn",
                  showComments ? "text-primary" : "text-muted-foreground",
                )}
              >
                <div
                  className={cn(
                    "p-2 rounded-full transition-colors",
                    showComments
                      ? "bg-primary/10"
                      : "bg-transparent group-hover/btn:bg-primary/10",
                  )}
                >
                  <MessageCircle size={18} />
                </div>
                <span>{post.commentCount || 0}</span>
              </button>

              <button
                onClick={handleRepost}
                disabled={repostMutation.isPending}
                className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-all group/btn"
              >
                <div className="p-2 rounded-full bg-transparent group-hover/btn:bg-primary/10 transition-colors">
                  <Share2
                    size={18}
                    className={repostMutation.isPending ? "animate-spin" : ""}
                  />
                </div>
                <span>{t("share")}</span>
              </button>
            </div>

            <div className="text-xs text-muted-foreground font-medium">
              {post.repostCount || 0} {t("reposts")}
            </div>
          </div>

          {/* Comment Section */}
          <AnimatePresence>
            {showComments && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-6 mt-6 border-t border-border/50 space-y-6">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                      U
                    </div>
                    <div className="flex-1 relative flex gap-2">
                      <Input
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleAddComment()
                        }
                        placeholder={t("write_comment")}
                        className="bg-muted/30 border-none rounded-xl h-10 focus-visible:ring-1 focus-visible:ring-primary/20"
                      />
                      <Button
                        onClick={handleAddComment}
                        disabled={
                          !commentText.trim() || addCommentMutation.isPending
                        }
                        size="icon"
                        className="rounded-xl shrink-0 h-10 w-10"
                      >
                        {addCommentMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send size={18} />
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Comments List */}
                  <div className="space-y-4">
                    {isLoadingComments ? (
                      <div className="flex justify-center py-4">
                        <Loader2 className="w-6 h-6 animate-spin text-primary/40" />
                      </div>
                    ) : comments && comments.length > 0 ? (
                      comments.map((comment) => (
                        <div
                          key={comment.id}
                          className="flex gap-3 group/comment"
                        >
                          <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground shrink-0 overflow-hidden">
                            <img
                              src={
                                comment.authorImageUrl
                                  ? comment.authorImageUrl.startsWith("http")
                                    ? comment.authorImageUrl
                                    : `/${comment.authorImageUrl}`
                                  : `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.authorName || "User")}&size=32`
                              }
                              alt=""
                            />
                          </div>
                          <div className="flex-1">
                            <div className="bg-muted/40 p-3 rounded-2xl rounded-tl-none">
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-xs font-black text-foreground">
                                  {comment.authorName || `${t("user")} #${comment.userId}`}
                                </span>
                                <span className="text-[10px] text-muted-foreground font-medium">
                                  {new Date(
                                    comment.createdAt,
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                                {comment.content}
                              </p>
                            </div>
                            <div className="flex items-center gap-4 mt-1 ml-2">
                              <button className="text-[10px] font-bold text-muted-foreground hover:text-primary transition-colors">
                                {t("like")}
                              </button>
                              <button className="text-[10px] font-bold text-muted-foreground hover:text-primary transition-colors">
                                {t("reply")}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6 text-sm text-muted-foreground font-medium italic opacity-60">
                        {t("no_comments_yet")}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteDialogOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDeleteDialogOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden z-10"
            >
              <div className="p-8 text-center">
                <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Trash2 size={40} />
                </div>
                <h3 className="text-xl font-black text-foreground mb-3">
                  {t("delete")}
                </h3>
                <p className="text-muted-foreground font-medium leading-relaxed mb-8">
                  {t("confirm_delete_post")}
                </p>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setIsDeleteDialogOpen(false)}
                    className="flex-1 rounded-2xl h-12 font-bold border-border/60 hover:bg-muted"
                  >
                    {t("cancel")}
                  </Button>
                  <Button
                    onClick={confirmDelete}
                    disabled={deleteMutation.isPending}
                    className="flex-1 rounded-2xl h-12 font-bold bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200"
                  >
                    {deleteMutation.isPending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      t("delete")
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
