export type UserRole = "guest" | "user" | "contributor" | "admin";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  community?: string;
}

export type ReportStatus = "open" | "resolved";

export interface Citation {
  articleId: string;
  title: string;
  tribe: string;
  category: string;
  sourceUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  timestamp: string;
}

export interface ChatSession {
  id: string;
  title: string;
  tribeFilter: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface CulturalArticle {
  id: string;
  tribe: string;
  category: string;
  title: string;
  summary: string;
  content: string;
  sourceUrl?: string;
  verified: boolean;
  updatedAt: string;
}

export interface DiscussionReply {
    id: string;
    authorName: string;
    authorRole: UserRole;
    body: string;
    createdAt: string;
}

export interface DiscussionThread {
  id: string;
  articleId: string;
  articleTitle: string;
  authorName: string;
  authorRole: UserRole;
  title: string;
  body: string;
    repliesCount: number;
    replies: DiscussionReply[];
  createdAt: string;
}

export interface FeedbackReport {
    id: string;
    articleId?: string;
    targetTitle: string;
    category: "inaccuracy" | "missing_context" | "regional_variation";
    reportedBy: string;
    message: string;
    status: ReportStatus;
    createdAt: string;
}