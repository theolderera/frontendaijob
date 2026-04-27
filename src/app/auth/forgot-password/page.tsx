"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/src/lib/axios";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Mail, ArrowLeft, KeyRound, Sparkles } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSent, setIsSent] = useState(false);

  const mutation = useMutation({
    mutationFn: async (value: string) => {
      await api.post("/Auth/forgot-password", { email: value });
    },
    onSuccess: () => {
      setIsSent(true);
      toast.success("Пайванд барои барқарорсозии рамз фиристода шуд!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Хатогӣ ҳангоми фиристодан");
    }
  });

  return (
    <div className="fixed inset-0 flex items-center justify-center p-6 bg-background overflow-hidden z-[60]">
       {/* Decorative Background Elements */}
       <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -mr-64 -mt-64" />
       <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] -ml-64 -mb-64" />

       <motion.div 
         initial={{ opacity: 0, scale: 0.95 }}
         animate={{ opacity: 1, scale: 1 }}
         className="w-full max-w-md relative"
       >
         {/* Brand Logo Header */}
         <div className="flex flex-col items-center mb-10 text-center gap-4">
            <Link href="/" className="group">
              <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20 transition-transform group-hover:scale-105">
                <span className="text-primary-foreground font-black text-2xl">A</span>
              </div>
            </Link>
            <div className="space-y-2">
               <h1 className="text-3xl font-extrabold font-heading text-foreground">Барқарори рамз</h1>
               <p className="text-muted-foreground text-sm max-w-[280px]">
                 Почтаи электронии худро ворид кунед ва мо ба шумо пайванд мефиристем
               </p>
            </div>
         </div>

         <div className="aj-card p-8 shadow-2xl shadow-primary/10 border-border/80 relative overflow-hidden">
           {isSent ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-6"
              >
                 <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles size={40} />
                 </div>
                 <div className="space-y-2">
                    <h3 className="text-xl font-bold">Тафтиш кунед!</h3>
                    <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                      Мо ба <strong>{email}</strong> дастурҳоро фиристем. Лутфан қуттии паёмҳои худро тафтиш кунед.
                    </p>
                 </div>
                 <Button 
                   onClick={() => setIsSent(false)} 
                   variant="outline" 
                   className="w-full h-11 rounded-xl"
                 >
                   Боз кӯшиш кардан
                 </Button>
              </motion.div>
           ) : (
             <form
               className="space-y-6"
               onSubmit={(e) => {
                 e.preventDefault();
                 mutation.mutate(email);
               }}
             >
               <div className="space-y-2">
                 <Label htmlFor="email">Почтаи электронӣ</Label>
                 <div className="relative group">
                   <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                   <Input
                     id="email"
                     type="email"
                     placeholder="example@mail.com"
                     className="pl-10 h-11 border-border/50 focus:border-primary transition-all rounded-xl"
                     required
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                   />
                 </div>
               </div>

               <Button 
                 type="submit"
                 className="w-full h-11 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all" 
                 disabled={mutation.isPending || !email.trim()}
               >
                 {mutation.isPending ? (
                   <div className="flex items-center gap-2">
                     <motion.div 
                       animate={{ rotate: 360 }}
                       transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                       className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                     />
                     Дар ҳоли фиристодан...
                   </div>
                 ) : (
                   <div className="flex items-center gap-2">
                     Фиристодани пайванд <KeyRound size={18} />
                   </div>
                 )}
               </Button>
             </form>
           )}
         </div>

         <div className="mt-8 text-center">
            <Link 
              href="/auth/login" 
              className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary transition-colors group"
            >
              <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
              Баргашт ба саҳифаи вуруд
            </Link>
         </div>
       </motion.div>
    </div>
  );
}

