// Renders user and assistant messages, turns Markdown into clean Headings and bullet points without react-markdown, displaygrounded source cards and gives users inline "Discuss" and "Report inaccuracy" actions
import { useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { BookOpen, ExternalLink, Flag, MessageCircle } from "lucide-react";
import type { ChatMessage } from "../../types/capsule";

interface MessageBubbleProps { 
    message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) { 
    const [reported, setReported] = useState(false);
    const isAssistant = message.role === "assistant";

    return (
        <div className={`message-row ${message.role}`}>
            <div className="message-bubble">
                {isAssistant ? (
                    <div className="message-markdown">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                ) : (
                        <p>{message.content}</p>
                )}
                {isAssistant && message.citations && message.citations.length > 0 && (
                    <div className="citations-list">
                        {message.citations.map((citation) => (
                            <div className="citation-card" key={citation.articleId}>
                                <div className="citation-info">
                                    <BookOpen size={15} color="var(--color-primary)" />
                                    <span className="citation-title">{citation.title}</span>
                                    <span className="badge">{citation.tribe}</span>
                                    <span className="badge badge-accent">{ citation.category}</span>
                                </div>

                                <div className="citation-links">
                                    <Link to="/discussions" className="citation-link">
                                        <MessageCircle size={13} />
                                        Discuss
                                    </Link>
                                    {citation.sourceUrl && (
                                        <a
                                            href={citation.sourceUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="citation-link">
                                            Source <ExternalLink size={13}/>
                                            </a>
                                    )}
                                </div>
                            </div>
                       ))}
                    </div>
                )}
            </div>
            <div className="message-meta">
                <span>{message.timestamp}</span>
                {isAssistant && (
                    <button
                        type="button"
                        className={`message-action-btn ${reported ? "reported" : ""}`}
                        disabled={reported}>
                        <Flag size={12} />
                        {reported ? "Flagged for community review":"Report inaccuracy"}
                    </button>
                )}
            </div>
        </div>
    )
}