import type {
    ChatMessage,
    ChatSession,
    CulturalArticle,
    DiscussionReply,
  DiscussionThread,
    FeedbackReport,
  } from "../types/capsule";
  
  export const TRIBES: string[] = ["Kikuyu", "Luhya", "Kamba", "Kisii", "Meru"];
  
  export const CATEGORIES: string[] = [
    "Creation Story",
    "Greetings",
    "Initiation Rites",
    "Naming Ceremonies",
    "Marriage",
  ];
  
  let mockArticles: CulturalArticle[] = [
    {
      id: "kikuyu-marriage-01",
      tribe: "Kikuyu",
      category: "Marriage",
      title: "The Gĩkũyũ Marital Process (Rũracio & Kũhanda Ithĩgĩ)",
      summary:
        "An overview of the stages in traditional Agĩkũyũ marriage, from family introductions to rũracio negotiations.",
      content:
        "Traditional Gĩkũyũ marriage is a union of two families rather than two individuals. It progresses through structured visits including Kũmenya mũciĩ (knowing the home), Kũhanda ithĩgĩ (booking/planting the branch), and Rũracio (bridewealth negotiations led by elders).",
      sourceUrl: "https://nyamburaandmumo.wordpress.com/",
      verified: true,
      updatedAt: "2026-11-12",
    },
    {
      id: "kikuyu-naming-01",
      tribe: "Kikuyu",
      category: "Naming Ceremonies",
      title: "Agĩkũyũ Traditional Naming System",
      summary:
        "How children inherit names alternating between paternal and maternal grandparents to preserve family lineage.",
      content:
        "In Gĩkũyũ tradition, the firstborn son is named after the father's father, the firstborn daughter after the father's mother, the second son after the mother's father, and the second daughter after the mother's mother.",
      verified: true,
      updatedAt: "2026-11-15",
    },
    {
      id: "kikuyu-initiation-01",
      tribe: "Kikuyu",
      category: "Initiation Rites",
      title: "Irua: Rites of Passage into Adulthood",
      summary:
        "The historical role of initiation (Irua) in forming age-sets (Mariika) and teaching civic responsibility.",
      content:
        "Irua marked the formal transition from childhood to adulthood among the Agĩkũyũ. Initiates underwent mentorship in community ethics, governance, and social duties, forming lifelong age-sets known as Mariika.",
      sourceUrl: "https://www.paukwa.or.ke/",
      verified: true,
      updatedAt: "2026-11-18",
    },
  ];
  
  export const mockChatMessages: ChatMessage[] = [
    {
      id: "msg-welcome-01",
      role: "assistant",
      content:
        "Wakia! Ask me anything about Kenyan indigenous heritage—such as **Kikuyu marriage customs (Rũracio)**, **traditional naming systems**, or **initiation rites (Irua)**.",
      timestamp: "10:00 AM",
    },
    {
      id: "msg-sample-user-01",
      role: "user",
      content: "How does the traditional Kikuyu naming system work?",
      timestamp: "10:01 AM",
    },
    {
      id: "msg-sample-assistant-01",
      role: "assistant",
      content:
        "### Agĩkũyũ Traditional Naming System\n\nIn Gĩkũyũ tradition, children inherit names in a structured alternating pattern to honor both sides of the family:\n\n* **Firstborn son:** Named after the father's father\n* **Firstborn daughter:** Named after the father's mother\n* **Second son:** Named after the mother's father\n* **Second daughter:** Named after the mother's mother",
      citations: [
        {
          articleId: "kikuyu-naming-01",
          title: "Agĩkũyũ Traditional Naming System",
          tribe: "Kikuyu",
          category: "Naming Ceremonies",
        },
      ],
      timestamp: "10:01 AM",
    },
  ];
  
  const mockChatSessions: ChatSession[] = [
    {
      id: "session-naming-01",
      title: "Kikuyu Naming System",
      tribeFilter: "Kikuyu",
      messages: mockChatMessages,
      updatedAt: "2026-12-07",
    },
    {
      id: "session-marriage-01",
      title: "Rũracio & Kũhanda Ithĩgĩ",
      tribeFilter: "Kikuyu",
      messages: [
        {
          id: "msg-m-01",
          role: "user",
          content: "What happens during Kũhanda Ithĩgĩ?",
          timestamp: "Yesterday",
        },
        {
          id: "msg-m-02",
          role: "assistant",
          content:
            "### The Gĩkũyũ Marital Process (Rũracio & Kũhanda Ithĩgĩ)\n\n**Kũhanda ithĩgĩ** (literally 'planting the branch') is the formal engagement step following family introductions (*Kũmenya mũciĩ*), signaling that the bride is spoken for before *Rũracio* negotiations begin.",
          citations: [
            {
              articleId: "kikuyu-marriage-01",
              title: "The Gĩkũyũ Marital Process (Rũracio & Kũhanda Ithĩgĩ)",
              tribe: "Kikuyu",
              category: "Marriage",
              sourceUrl: "https://nyamburaandmumo.wordpress.com/",
            },
          ],
          timestamp: "Yesterday",
        },
      ],
      updatedAt: "2026-12-06",
    },
  ];
  
  let mockDiscussions: DiscussionThread[] = [
    {
      id: "disc-01",
      articleId: "kikuyu-marriage-01",
      articleTitle: "The Gĩkũyũ Marital Process (Rũracio & Kũhanda Ithĩgĩ)",
      authorName: "Wanjiku M.",
      authorRole: "contributor",
      title: "Regional differences between Nyeri and Kiambu during Kũhanda Ithĩgĩ",
      body: "In parts of Nyeri, the order of elders' blessings and the items brought during Kũhanda Ithĩgĩ differ slightly from what is practiced in Kiambu. Should we document both variations in the archive entry?",
      repliesCount: 2,
      createdAt: "2026-12-01",
      replies: [
        {
          id: "rep-01",
          authorName: "Kamau N.",
          authorRole: "contributor",
          body: "Yes—in Kiambu, Kũhanda Ithĩgĩ is often combined with initial introductions when families live far apart, whereas in Nyeri and Murang'a elders still prefer keeping Kũmenya Mũciĩ strictly separate.",
          createdAt: "2026-12-02",
        },
        {
          id: "rep-02",
          authorName: "Dr. Njeri K.",
          authorRole: "admin",
          body: "Great point. I've queued a note to add a 'Regional Variations' subsection to the Kikuyu Marriage record once we confirm the Murang'a sequence.",
          createdAt: "2026-12-03",
        },
      ],
    },
    {
      id: "disc-02",
      articleId: "kikuyu-naming-01",
      articleTitle: "Agĩkũyũ Traditional Naming System",
      authorName: "Mwangi T.",
      authorRole: "user",
      title: "How are twins or children born out of sequence named?",
      body: "The archive covers the alternating paternal/maternal grandparent rule well, but how did families handle twins or a case where a namesake had passed away?",
      repliesCount: 1,
      createdAt: "2026-12-04",
      replies: [
        {
          id: "rep-03",
          authorName: "Wambui G.",
          authorRole: "contributor",
          body: "With twins of the same sex, the elder twin takes the paternal grandparent's name and the second takes the maternal grandparent's name immediately—preserving the alternation in order of birth.",
          createdAt: "2026-12-05",
        },
      ],
    },
];
  
let mockFeedbackReports: FeedbackReport[] = [
  {
    id: "rep-fb-01",
    articleId: "kikuyu-marriage-01",
    targetTitle: "The Gĩkũyũ Marital Process (Rũracio & Kũhanda Ithĩgĩ)",
    category: "regional_variation",
    reportedBy: "Wanjiku M.",
    message:
      "Add a note distinguishing Kiambu and Nyeri sequences during Kũhanda Ithĩgĩ and Kũmenya Mũciĩ.",
    status: "open",
    createdAt: "2026-12-03",
  },
  {
    id: "rep-fb-02",
    articleId: "kikuyu-naming-01",
    targetTitle: "Agĩkũyũ Traditional Naming System",
    category: "missing_context",
    reportedBy: "Mwangi T.",
    message:
      "Please clarify naming conventions for twins and children born after a bereavement.",
    status: "open",
    createdAt: "2026-12-05",
  },
  {
    id: "rep-fb-03",
    targetTitle: "AI Chat Response — Irua Age-Sets",
    category: "inaccuracy",
    reportedBy: "Kamau N.",
    message:
      "Verified that Mariika naming spanned multiple initiation years; citation link updated.",
    status: "resolved",
    createdAt: "2026-11-28",
  },
];
  
  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  
  export async function getArticles(tribe?: string, category?: string): Promise<CulturalArticle[]> {
    await delay(250);
    return mockArticles.filter((article) => {
      const matchesTribe = !tribe || tribe === "All" || article.tribe === tribe;
      const matchesCategory = !category || category === "All" || article.category === category;
      return matchesTribe && matchesCategory;
    });
  }
  
  export async function addArticle(
    payload: Omit<CulturalArticle, "id" | "updatedAt" | "verified">
  ): Promise<CulturalArticle> {
    await delay(300);
    const created: CulturalArticle = {
      ...payload,
      id: `${payload.tribe.toLowerCase()}-${Date.now()}`,
      verified: false,
      updatedAt: new Date().toISOString().split("T")[0],
    };
    mockArticles = [created, ...mockArticles];
    return created;
  }
  
  export async function getChatSessions(): Promise<ChatSession[]> {
    await delay(200);
    return mockChatSessions;
  }
  
  export async function getDiscussions(): Promise<DiscussionThread[]> {
    await delay(200);
    return mockDiscussions;
}
  
export async function createDiscussion(payload: {
    articleId: string;
    articleTitle: string;
    authorName: string;
    title: string;
    body: string;
  }): Promise<DiscussionThread> {
    await delay(250);
    const created: DiscussionThread = {
      id: `disc-${Date.now()}`,
      articleId: payload.articleId,
      articleTitle: payload.articleTitle,
      authorName: payload.authorName.trim() || "Community Member",
      authorRole: "user",
      title: payload.title.trim(),
      body: payload.body.trim(),
      repliesCount: 0,
      replies: [],
      createdAt: new Date().toISOString().split("T")[0],
    };
    mockDiscussions = [created, ...mockDiscussions];
    return created;
  }
  
  export async function addReply(
    threadId: string,
    payload: { authorName: string; body: string }
  ): Promise<DiscussionReply> {
    await delay(250);
    const newReply: DiscussionReply = {
      id: `rep-${Date.now()}`,
      authorName: payload.authorName.trim() || "Community Member",
      authorRole: "user",
      body: payload.body.trim(),
      createdAt: new Date().toISOString().split("T")[0],
    };
  
    mockDiscussions = mockDiscussions.map((thread) =>
      thread.id === threadId
        ? {
            ...thread,
            repliesCount: thread.repliesCount + 1,
            replies: [...thread.replies, newReply],
          }
        : thread
    );
  
    return newReply;
}
  
  
  export async function askCapsule(query: string): Promise<ChatMessage> {
    await delay(700);
    const lower = query.toLowerCase();
  
    const matched = mockArticles.find(
      (a) =>
        lower.includes(a.category.toLowerCase()) ||
        lower.includes(a.tribe.toLowerCase()) ||
        (lower.includes("ruracio") && a.id === "kikuyu-marriage-01") ||
        (lower.includes("name") && a.id === "kikuyu-naming-01") ||
        (lower.includes("irua") && a.id === "kikuyu-initiation-01")
    );
  
    if (!matched) {
      return {
        id: `msg-${Date.now()}`,
        role: "assistant",
        content:
          "I don't have a curated cultural record matching that exact question yet. Try asking about **Kikuyu marriage (Rũracio)**, **naming ceremonies**, or **initiation rites (Irua)**.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
    }
  
    return {
      id: `msg-${Date.now()}`,
      role: "assistant",
      content: `### ${matched.title}\n\n${matched.content}\n\n*Want to explore regional variations? Open the linked community discussion or browse the **${matched.category}** archive.*`,
      citations: [
        {
          articleId: matched.id,
          title: matched.title,
          tribe: matched.tribe,
          category: matched.category,
          sourceUrl: matched.sourceUrl,
        },
      ],
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
}
  
export async function createArticle(
  payload: Omit<CulturalArticle, "id" | "updatedAt">
): Promise<CulturalArticle> {
  await delay(250);
  const created: CulturalArticle = {
    ...payload,
    id: `${payload.tribe.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
    updatedAt: new Date().toISOString().split("T")[0],
  };
  mockArticles = [created, ...mockArticles];
  return created;
}

export async function updateArticle(
  id: string,
  updates: Partial<Omit<CulturalArticle, "id">>
): Promise<CulturalArticle | null> {
  await delay(200);
  let updatedItem: CulturalArticle | null = null;
  mockArticles = mockArticles.map((article) => {
    if (article.id !== id) return article;
    updatedItem = {
      ...article,
      ...updates,
      updatedAt: new Date().toISOString().split("T")[0],
    };
    return updatedItem;
  });
  return updatedItem;
}

export async function deleteArticle(id: string): Promise<void> {
  await delay(200);
  mockArticles = mockArticles.filter((article) => article.id !== id);
}

export async function getFeedbackReports(): Promise<FeedbackReport[]> {
  await delay(200);
  return mockFeedbackReports;
}

export async function toggleReportStatus(
  id: string
): Promise<FeedbackReport | null> {
  await delay(180);
  let updatedReport: FeedbackReport | null = null;
  mockFeedbackReports = mockFeedbackReports.map((report) => {
    if (report.id !== id) return report;
    updatedReport = {
      ...report,
      status: report.status === "open" ? "resolved" : "open",
    };
    return updatedReport;
  });
  return updatedReport;
}

export function addTribe(name: string): string[] {
  const cleaned = name.trim();
  if (cleaned && !TRIBES.includes(cleaned)) {
    TRIBES.push(cleaned);
  }
  return [...TRIBES];
}

export function addCategory(name: string): string[] {
  const cleaned = name.trim();
  if (cleaned && !CATEGORIES.includes(cleaned)) {
    CATEGORIES.push(cleaned);
  }
  return [...CATEGORIES];
}
