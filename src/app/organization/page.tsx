"use client";

import { motion } from "framer-motion";
import {
  Building2,
  Search,
  ArrowRight,
  Users,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Briefcase,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const featuredOrgs = [
  {
    id: 1,
    name: "Innovative Solutions LLC",
    type: "IT Services",
    location: "Душанбе",
    employees: "50-100",
    description:
      "Пешсаф дар соҳаи рушди нармафзор ва машварати технологӣ дар Тоҷикистон.",
    followers: "1.2k",
    jobs: 12,
    gradient: "from-blue-600 to-indigo-600",
  },
  {
    id: 2,
    name: "Somon Tech",
    type: "Fintech",
    location: "Remote",
    employees: "20-50",
    description: "Бузургтарин платформаи молиявии рақамӣ барои тиҷорати хурд.",
    followers: "850",
    jobs: 5,
    gradient: "from-emerald-600 to-teal-600",
  },
  {
    id: 3,
    name: "Digital Art Studio",
    type: "Design",
    location: "Хуҷанд",
    employees: "10-20",
    description:
      "Студияи креативӣ, ки ба брендинг ва дизайни UI/UX тахассус дорад.",
    followers: "2.4k",
    jobs: 3,
    gradient: "from-rose-600 to-orange-600",
  },
];

export default function OrganizationPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-black/5 pb-20">
      {/* Hero Section */}
      <section className="relative h-[400px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(var(--primary-rgb),0.1),transparent)]" />

        <div className="relative z-10 max-w-4xl w-full px-6 text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-black uppercase tracking-widest leading-none">
              <Sparkles size={14} /> Кашфи имкониятҳо
            </div>
            <h1 className="text-5xl md:text-6xl font-black text-foreground tracking-tighter leading-[0.9]">
              Беҳтарин ширкатҳоро <br />
              <span className="text-primary">пайдо кунед</span>
            </h1>
            <p className="text-muted-foreground font-medium text-lg max-w-2xl mx-auto">
              Ба ҷомеаи ширкатҳои инноватсионии Тоҷикистон ҳамроҳ шавед ва ҷои
              кори орзуҳои худро кашф намоед.
            </p>
          </motion.div>

          {/* Search Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col md:flex-row gap-3 p-2 bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl shadow-primary/5 border border-border/40 max-w-2xl mx-auto"
          >
            <div className="flex-1 relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={20}
              />
              <Input
                placeholder="Номи ширкат ё соҳа..."
                className="h-14 pl-12 border-0 bg-transparent focus-visible:ring-0 text-sm font-bold placeholder:font-medium"
              />
            </div>
            <Button className="h-14 px-8 rounded-2xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all">
              Ҷустуҷӯ
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Stats / Icons Pass */}
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-4 -mt-8 relative z-20">
        {[
          { label: "Ширкатҳои фаъол", value: "1,200+", icon: Building2 },
          { label: "Ҷойҳои холӣ", value: "450+", icon: Briefcase },
          { label: "Мутахассисон", value: "15k+", icon: Users },
          { label: "Рушди солона", value: "24%", icon: TrendingUp },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-border/40 shadow-xl shadow-black/5 flex items-center gap-4 group hover:border-primary/30 transition-all"
          >
            <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center text-primary shadow-inner rotate-3 group-hover:rotate-0 transition-transform duration-500">
              <stat.icon size={22} />
            </div>
            <div>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">
                {stat.label}
              </p>
              <p className="text-xl font-black text-foreground">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 mt-20 space-y-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-foreground tracking-tighter">
              Ширкатҳои пешсаф
            </h2>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mt-1">
              Featured Organizations
            </p>
          </div>
          <Button
            variant="ghost"
            className="rounded-xl font-black text-xs uppercase tracking-widest group"
          >
            Ҳамаро дидан{" "}
            <ArrowRight
              size={16}
              className="ml-2 group-hover:translate-x-1 transition-transform"
            />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredOrgs.map((org, i) => (
            <motion.div
              key={org.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 40 }} // Keep final state logic for scroll
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative p-6 rounded-4xl bg-secondary/20 border border-border/50 hover:border-primary/30 transition-all hover:bg-white hover:shadow-2xl hover:shadow-primary/5 group/item overflow-hidden"
            >
              <div
                className={`h-32 bg-linear-to-r ${org.gradient} p-8 flex items-end justify-between overflow-hidden relative`}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full -mr-16 -mt-16 blur-3xl" />
                <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-2xl relative z-10 -mb-16 border-4 border-white">
                  <span className="text-primary font-black text-lg">
                    {org.name[0]}
                  </span>
                </div>
              </div>

              <div className="p-8 pt-12 space-y-6 flex-1 flex flex-col">
                <div>
                  <h3 className="text-xl font-black text-foreground tracking-tight group-hover:text-primary transition-colors">
                    {org.name}
                  </h3>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">
                    {org.type} • {org.location}
                  </p>
                </div>

                <p className="text-sm font-medium text-muted-foreground leading-relaxed flex-1">
                  {org.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-border/40">
                  <div className="flex gap-4">
                    <div className="text-center">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">
                        Followers
                      </p>
                      <p className="text-sm font-black text-foreground">
                        {org.followers}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">
                        Jobs
                      </p>
                      <p className="text-sm font-black text-foreground">
                        {org.jobs}
                      </p>
                    </div>
                  </div>
                  <Link href={`/organization/${org.id}`}>
                    <Button
                      size="icon"
                      className="rounded-xl bg-secondary hover:bg-primary hover:text-white transition-all"
                    >
                      <ChevronRight size={20} />
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
