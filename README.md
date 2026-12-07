# Capsule — Indigenous Cultural Heritage Platform

**Capsule** is an AI-powered cultural heritage platform designed to preserve, explore, and share Kenyan indigenous knowledge through grounded conversational AI, a structured cultural archive, and community-led verification.

Traditional indigenous knowledge—spanning creation narratives, greetings, initiation rites (*Irua*), naming systems, and marriage customs (*Rũracio*)—has historically relied on oral transmission and scattered physical archives. Capsule centralizes these records into an interactive web application powered by Retrieval-Augmented Generation (RAG), ensuring every AI response is anchored in curated community entries with inline source citations.

---

## Key Features

- **Grounded Heritage Chat (`/chat`):** Conversational AI workspace that renders structured Markdown responses, attaches clickable source citation cards to every answer, supports community focus filters, tracks saved chat sessions, and includes a 5-prompt guest trial flow.
- **Cultural Knowledge Archive (`/explore`):** Searchable, filterable library organized by community (starting with Kikuyu and expanding across Bantu communities) and cultural themes, featuring full record readers and one-click *"Ask Capsule"* prompt handoffs.
- **Community Discussions (`/discussions`):** Threaded forums linked directly to individual archive records so learners and cultural contributors can document regional nuances across counties and clarify oral history details.
- **Role-Based Admin Dashboard (`/admin`):** Governance workspace for publishing and verifying cultural records, triaging community inaccuracy reports, and managing supported communities and thematic categories.
- **Role-Based Access Control (`/login`):** Protected routes and tailored UI permissions across four roles (`guest`, `user`, `contributor`, and `admin`).

---

## Role Permissions

| Role | Chat Quota | Archive & Discussions | Admin Dashboard (`/admin`) |
| :--- | :--- | :--- | :--- |
| **Guest** | 5 trial prompts | Read-only access | Blocked (redirects to `/login`) |
| **User (Learner)** | Unlimited | Full access + post threads & replies | Blocked |
| **Contributor** | Unlimited | Verified badge in discussions | Submit draft records, edit entries, triage reports |
| **Administrator** | Unlimited | Verified badge in discussions | Full access: publish, verify, delete records & manage taxonomy |

---

## Tech Stack

### Frontend (Implemented)
- **Framework:** React + TypeScript + Vite
- **Routing:** React Router (`react-router-dom`)
- **Styling:** Modular External CSS (`tokens.css` warm heritage design tokens, `global.css`, and feature-scoped stylesheets)
- **UI & Markdown:** `react-markdown`, `lucide-react`
- **Service Layer:** Mock-first API adapter (`src/services/mockApi.ts`) structured for drop-in backend integration

### Planned Backend Architecture
- **API Server:** Python + FastAPI + Uvicorn
- **AI & Retrieval:** LangChain RAG pipeline with semantic/hybrid search and LLM synthesis
- **Database & Auth:** Supabase (PostgreSQL, Auth, and `pgvector`)

---

## Project Structure

```text
src/
├── components/         # Shared layout components (Navbar)
├── features/
│   ├── admin/          # AdminPage, ArticleFormModal, AdminPage.css
│   ├── auth/           # AuthContext, ProtectedRoute, LoginPage
│   ├── chat/           # ChatPage, MessageBubble, ChatPage.css
│   ├── discussions/    # DiscussionsPage, NewThreadModal, DiscussionsPage.css
│   ├── explore/        # ExplorePage, ArticleModal, ExplorePage.css
│   └── home/           # HomePage, HomePage.css
├── services/           # mockApi.ts (data store & simulated RAG responses)
├── styles/             # tokens.css & global.css
└── types/              # Shared TypeScript interfaces (capsule.ts)