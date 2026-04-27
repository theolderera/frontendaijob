# AI-JOB: Project Context & Documentation

Ҳуҷҷати мазкур барои агентҳои сунъӣ (AI Agents) омода шудааст, то ҳангоми кор бо ин лоиҳа тамоми нозукиҳо ва сохтори онро бе сарфи вақти зиёд дарк кунанд.

## 1. Маълумоти Умумӣ (Overview)
* **Номи лоиҳа:** AI-JOB
* **Тавсиф:** Шабакаи касбии премиум (Premium Professional Network) барои пайдо кардани кор, кашфи истеъдодҳо ва истифодаи зеҳни сунъӣ (AI) дар ҷараёни корҷӯӣ.
* **Архитектура:** Frontend дар Next.js (App Router), Backend бо воситаи REST API бо истифода аз Axios ва React Query пайваст мешавад.

## 2. Стеки Технологӣ (Tech Stack)
* **Framework:** Next.js (версияи 16.2.3) ва React 19.2.4. (Диққат: Мувофиқи файли `AGENTS.md`, ин версияи нави Next.js буда, breaking changes дорад. Пеш аз навиштани кодҳои нав ҳуҷҷатҳои дохилии `node_modules/next/dist/docs/`-ро ба назар гиред).
* **Стилизатсия (Styling):** Tailwind CSS v4, Framer Motion (барои аниматсияҳои зебо), `tw-animate-css`.
* **Идоракунии Ҳолат (State Management):**
  * **Global State:** Zustand v5 (масалан `useAuthStore` барои нигоҳ доштани JWT Token ва маълумоти истифодабаранда бо ёрии `persist` middleware).
  * **Server State:** `@tanstack/react-query` v5 (`QueryProvider` дар `layout.tsx` фаъол карда шудааст).
* **HTTP Client:** Axios v1.15.0 ва API helpers дар ҷузвдони `src/lib/`.
* **Компонентҳои UI:** `shadcn` (дар `components/ui`), `radix-ui`, `lucide-react` (барои иконкаҳо).
* **Форма ва Валидатсия:** `react-hook-form` ва `zod`.
* **Огоҳиномаҳо (Notifications):** `sonner` (Toaster).

## 3. Сохтори Директорияҳо (Directory Structure)
* `/components/ui/` - Компонентҳои базавии Shadcn UI (button, card, input, ғара).
* `/src/app/` - Роутинг:
  * `/` (Саҳифаи асосӣ) - Шабакаи иҷтимоӣ (Feed), ки дар он постҳо, лайк, комментҳо, репост ва боргирии расмҳо мавҷуд аст.
  * `/auth/` - Саҳифаҳои бақайдгирӣ ва вуруд.
  * `/jobs/`, `/applications/` - Қисмати эълонҳои корӣ ва муроҷиатҳо.
  * `/network/`, `/messages/` - Шабакасозӣ ва паёмнависии байни корбарон.
  * `/profile/`, `/settings/`, `/organization/` - Идоракунии профилҳои ҳам корҷӯён (Candidate) ва ҳам ширкатҳо (Organization).
  * `/notifications/`, `/ai/` - Огоҳиномаҳо ва абзорҳои вобаста ба Зеҳни Сунъӣ.
* `/src/components/` - Компонентҳои мураккаб ва layout (Navbar, Footer, AuthGuard).
* `/src/hooks/` - Ҳукҳои React Query барои пайвастшавӣ ба API:
  * `usePost.ts`, `useJob.ts`, `useAuth.ts`, `useAi.ts`, `useProfileQueries.ts`, `useOrganizationQueries.ts`, `useMessagesQueries.ts`, `useConnection.ts`, `useNotification.ts`.
* `/src/store/` - Ҳукҳои Zustand барои UI ва Авторизатсия (`useAuthStore.ts`, `useProfileUIStore.ts`, `useOrganizationUIStore.ts`).
* `/src/lib/` - Функсияҳои ёридиҳанда (utils, axios instance).

## 4. Нозукиҳои Лоиҳа (Nuances & Logic)
1. **Авторизатсия:** Тамоми система бо компоненти `<AuthGuard>` (дар `layout.tsx`) идора карда мешавад. Он корбарони беиҷозатро блок карда, ба саҳифаи login равон мекунад. Корбар се намуд рол дорад: `Candidate`, `Organization`, `Admin`.
2. **Тарроҳӣ (Design Aesthetics):** Дар лоиҳа таваҷҷӯҳи зиёд ба "Premium Design" дода шудааст — истифодаи градиентҳо, blur (glassmorphism), hover effects, micro-animations (Framer Motion).
3. **API ва Хусусиятҳо (Features):** Дар саҳифаи асосии Feed (Home Page), коркарди файлҳо (FormData барои боргирии расм бо ёрии `useUploadImageMutation`) ва функсионалҳои шабеҳ ба LinkedIn пиёда шудаанд (like, comment, share/repost).
4. **Рутбаҳо ва API Responses:** Эҳтиёт шавед, ки дар hook-ҳои Query ҳамеша форматҳои дурусти ҷавоб аз backend (Array vs Object) чек карда мешаванд (масалан, дар `useFeedQuery`).

Ба агенте, ки баъдан ин файлро мехонад:
**Илтимос, кодҳои навро бо услуби мавҷуда (Tailwind + Framer Motion, Zustand барои Local state, React Query барои API) нависед ва аз қоидаҳои Next 16 (App Router) қатъиян пайравӣ кунед.**
