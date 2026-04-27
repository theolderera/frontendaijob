"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useOrganizationUIStore } from "@/src/store/useOrganizationUIStore";
import { useOrganizationQuery } from "@/src/hooks/useOrganizationQueries";
import { useCreatePostMutation, useUploadImageMutation } from "@/src/hooks/usePost";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useState } from "react";
import { ImagePlus, X, Loader2, Send, Newspaper, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  content: z.string().min(2, "Мазмун ҳатмӣ аст"),
  imageUrl: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function AddPostModal({ orgId }: { orgId: string }) {
  const { isAddPostOpen, setAddPostOpen } = useOrganizationUIStore((s) => s);
  const { data: org } = useOrganizationQuery(orgId);
  const addMutation = useCreatePostMutation();
  const uploadMutation = useUploadImageMutation();
  const userId = useAuthStore((s) => s.user?.id);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  if (!isAddPostOpen || !org?.id || !userId) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setValue("imageUrl", "");
  };

  const onSubmit = async (data: FormValues) => {
    let finalImageUrl = data.imageUrl;

    if (selectedFile) {
      try {
        const uploadResult = await uploadMutation.mutateAsync(selectedFile);
        finalImageUrl = uploadResult.url ?? undefined;
      } catch (error) {
        console.error("Upload failed", error);
        return;
      }
    }

    addMutation.mutate(
      { 
        content: data.content, 
        imageUrl: finalImageUrl, 
        organizationId: Number(org.id) 
      },
      { 
        onSuccess: () => {
          setAddPostOpen(false);
          reset();
          removeImage();
        } 
      }
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setAddPostOpen(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-zinc-950 rounded-[2.5rem] shadow-2xl w-full max-w-xl relative z-10 overflow-hidden border border-border/50"
        >
          {/* Header */}
          <div className="p-8 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                  <Newspaper size={28} />
               </div>
               <div>
                  <h2 className="text-2xl font-black text-foreground tracking-tight">Нашри навигарӣ</h2>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles size={12} className="text-primary" /> Сохтани контенти ширкат
                  </p>
               </div>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setAddPostOpen(false)}
              className="rounded-xl hover:bg-secondary transition-all"
            >
              <X size={20} />
            </Button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-8 pt-4 space-y-6">
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Матни навигарӣ
                </label>
                <Textarea
                  {...register("content")}
                  rows={5}
                  placeholder={`Дар ширкати ${org.name || "мо"} чӣ чизи ҷолиб рӯй дод?`}
                  className="rounded-4xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all p-6 text-sm font-medium leading-relaxed min-h-[140px] border-2 focus:border-primary/20"
                />
                {errors.content && (
                   <p className="text-rose-500 text-[10px] font-black uppercase mt-2 pl-2">
                      {errors.content.message}
                   </p>
                )}
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                  <ImagePlus size={14} className="text-primary" /> Замимаи расм
                </label>
                
                {previewUrl ? (
                  <div className="relative rounded-4xl overflow-hidden border-2 border-border/50 group bg-secondary/20">
                    <img src={previewUrl} alt="Preview" className="w-full h-56 object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <Button 
                        type="button" 
                        variant="destructive" 
                        size="sm" 
                        onClick={removeImage}
                        className="rounded-xl font-black text-[10px] uppercase tracking-widest"
                       >
                         <X size={14} className="mr-1.5" /> Нест кардан
                       </Button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border/60 rounded-4xl cursor-pointer bg-secondary/10 hover:bg-primary/5 hover:border-primary/40 transition-all group">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-900 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <ImagePlus size={24} className="text-primary" />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-black text-foreground uppercase tracking-tight">Иловаи расм</p>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-1">PNG, JPG то 10MB</p>
                      </div>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                  </label>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-border/40">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => setAddPostOpen(false)}
                className="h-14 rounded-2xl px-8 font-black text-xs uppercase tracking-widest hover:bg-secondary"
              >
                Бекор кардан
              </Button>
              <Button
                type="submit"
                disabled={addMutation.isPending || uploadMutation.isPending}
                className="h-14 rounded-2xl px-10 bg-primary text-primary-foreground font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all min-w-[160px]"
              >
                {(addMutation.isPending || uploadMutation.isPending) ? (
                   <Loader2 size={18} className="animate-spin" />
                ) : (
                   <span className="flex items-center gap-2">
                      <Send size={18} /> Нашр кардан
                   </span>
                )}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

