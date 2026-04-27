"use client";

import { useState } from "react";
import { Heart, MessageSquare, Send, Share2, MoreHorizontal, User, Clock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { 
  useLikePostMutation, 
  useCommentsQuery, 
  useAddCommentMutation,
  PostComment,
  PostFeedItem
} from "@/src/hooks/usePost";
import { useAuthStore } from "@/src/store/useAuthStore";
import { cn } from "@/src/lib/utils";

// Native relative timestamp formatter
function formatRelativeTime(dateStr: string) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "ҳозир";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}м пеш`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}с пеш`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}р пеш`;
  
  return date.toLocaleDateString("tg-TJ", { month: "short", day: "numeric" });
}

interface PostItemProps {
  post: PostFeedItem;
  orgName?: string;
  orgLogo?: string;
}

export function PostItem({ post, orgName, orgLogo }: PostItemProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const { token } = useAuthStore();

  const likeMutation = useLikePostMutation();
  const { 
    data: comments, 
    isLoading: isLoadingComments, 
    isError: isCommentsError 
  } = useCommentsQuery(post.id, showComments);
  const addCommentMutation = useAddCommentMutation();
  const commentsCount = showComments
    ? (comments?.length ?? post.commentCount ?? 0)
    : (post.commentCount ?? 0);

  const handleLike = () => {
    if (!token) return;
    likeMutation.mutate(post.id);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !commentText.trim()) return;
    addCommentMutation.mutate(
      { postId: post.id, content: commentText },
      { onSuccess: () => setCommentText("") }
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="aj-card overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 group"
    >
      <div className="p-6 pb-4">
        {/* Post Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-secondary/50 overflow-hidden border border-border flex items-center justify-center p-1 group-hover:scale-105 transition-transform duration-300">
              {orgLogo ? (
                <img src={orgLogo} alt={orgName} className="w-full h-full object-contain rounded-xl" />
              ) : (
                <span className="text-primary font-black text-xl">
                  {orgName?.charAt(0) || "O"}
                </span>
              )}
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-foreground text-lg hover:text-primary transition-colors cursor-pointer leading-tight">
                {orgName || "Organization"}
              </h3>
              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                 <Clock size={12} className="text-primary/60" />
                 <span>{formatRelativeTime(post.createdAt)}</span>
                 <span className="w-1 h-1 rounded-full bg-border" />
                 <span className="text-primary/80">Public</span>
              </div>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-muted-foreground hover:bg-primary/5 hover:text-primary rounded-xl h-10 w-10 transition-all font-bold"
            title="Options"
          >
            <MoreHorizontal size={20} />
          </Button>
        </div>

        {/* Post Content */}
        <div className="mb-6">
          <p className="text-foreground font-medium leading-relaxed tracking-tight text-lg whitespace-pre-wrap">
            {post.content}
          </p>
        </div>

        {/* Post Image */}
        {post.imageUrl && (
          <div className="mb-6 -mx-6 bg-muted/30 overflow-hidden border-y border-border/50 relative">
            <img 
              src={post.imageUrl} 
              alt="Post" 
              className="w-full h-auto max-h-[600px] object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent pointer-events-none" />
          </div>
        )}

        {/* Post Stats */}
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
             <div className="flex -space-x-1.5">
                {Array.from({ length: Math.min(post.likeCount || 0, 3) }).map((_, i) => (
                   <div key={i} className="w-6 h-6 rounded-full bg-primary border-2 border-background flex items-center justify-center text-[8px] text-white">
                      <Heart size={10} fill="white" />
                   </div>
                ))}
             </div>
             <span className="text-xs font-black text-muted-foreground tracking-tight">{post.likeCount || 0} писанд</span>
          </div>
          <div className="flex items-center gap-4 text-xs font-black text-muted-foreground">
            <button onClick={() => setShowComments(!showComments)} className="hover:text-primary transition-colors">
              {commentsCount} шарҳ
            </button>
            <span>{post.repostCount || 0} репост</span>
          </div>
        </div>

        {/* Post Actions */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <Button 
            variant="ghost" 
            onClick={handleLike}
            title="Like Post"
            className={cn(
              "h-12 rounded-2xl gap-2 transition-all font-black text-xs",
              post.likedByMe ? 'text-primary bg-primary/5' : 'text-muted-foreground hover:bg-primary/5 hover:text-primary'
            )}
          >
            <Heart size={18} fill={post.likedByMe ? "currentColor" : "none"} className={post.likedByMe ? "animate-bounce" : ""} />
            <span>Писанд</span>
          </Button>
          <Button 
            variant="ghost" 
            onClick={() => setShowComments(!showComments)}
            title="Comment on Post"
            className={cn(
              "h-12 rounded-2xl gap-2 transition-all font-black text-xs",
              showComments ? 'text-primary bg-primary/5' : 'text-muted-foreground hover:bg-primary/5 hover:text-primary'
            )}
          >
            <MessageCircle size={18} />
            <span>Шарҳ</span>
          </Button>
          <Button 
            variant="ghost" 
            title="Repost this content"
            className="h-12 rounded-2xl gap-2 text-muted-foreground hover:bg-primary/5 hover:text-primary transition-all font-black text-xs"
          >
            <Share2 size={18} />
            <span>Репост</span>
          </Button>
        </div>
      </div>

      {/* Comment Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-secondary/20 border-t border-border/60 px-6 py-4"
          >
            <form onSubmit={handleAddComment} className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shrink-0">
                <User size={18} />
              </div>
              <div className="flex-1 relative">
                <Input
                  placeholder="Шарҳи худро нависед..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="bg-white border-border rounded-xl h-11 text-sm font-medium focus:ring-primary/20 pr-12"
                />
                <button 
                  type="submit" 
                  title="Ирсол"
                  disabled={addCommentMutation.isPending || !commentText.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-primary disabled:text-muted-foreground hover:bg-primary/5"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>

            <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {isLoadingComments ? (
                <div className="py-10 text-center space-y-3">
                   <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                   <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Боркунии шарҳҳо...</p>
                </div>
              ) : isCommentsError ? (
                <div className="py-10 text-center space-y-3">
                   <p className="text-xs font-bold text-rose-500 uppercase tracking-widest">Хатогӣ дар боркунии шарҳҳо</p>
                   <Button variant="ghost" size="sm" onClick={() => setShowComments(true)} className="text-[10px] font-black underline uppercase">Дубора кӯшиш кунед</Button>
                </div>
              ) : comments && comments.length > 0 ? (
                comments.map((comment: PostComment) => (
                  <div key={comment.id} className="flex gap-4">
                    <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-[10px] font-black text-muted-foreground border border-border shrink-0">
                       USER
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-border/50 shadow-sm relative group">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-black text-sm text-foreground">Корбар #{comment.userId}</span>
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
                            {formatRelativeTime(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-foreground/80 leading-relaxed">
                          {comment.content}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 pl-1 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                         <button className="hover:text-primary transition-colors" title="Писанд">Писанд</button>
                         <button className="hover:text-primary transition-colors" title="Ҷавоб">Ҷавоб</button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center space-y-3 opacity-40">
                  <MessageSquare size={32} className="mx-auto text-muted-foreground" />
                  <p className="text-sm font-bold tracking-tight">Ҳоло ягон шарҳ нест</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
