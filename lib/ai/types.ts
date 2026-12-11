import type { AiTool, QuizQuestion } from "@/types";

/**
 * Provider-agnostic contract for AI Studio. The prototype ships a simulated provider;
 * a production build would implement the same interface on the server (never in the browser)
 * and keep every output as a draft until an educator approves it.
 */
export interface QuizRequest { topic: string; level: string; count: number; difficulty: "easy" | "medium" | "hard" }
export interface NotesRequest { topic: string; level: string; format: "summary" | "detailed" | "revision" }
export interface LessonRequest { topic: string; level: string; durationMin: number; style: "lecture" | "workshop" | "flipped" }
export interface FeedbackRequest { studentName: string; assignmentTitle: string; submission: string; grade?: number; maxPoints?: number; tone: "encouraging" | "direct" | "formal" }
export interface ChatMessage { role: "user" | "assistant"; content: string }

export interface AiProvider {
  readonly name: string;
  readonly simulated: boolean;
  generateQuiz(req: QuizRequest, signal?: AbortSignal): Promise<QuizQuestion[]>;
  generateNotes(req: NotesRequest, signal?: AbortSignal): Promise<string>;
  generateLessonPlan(req: LessonRequest, signal?: AbortSignal): Promise<string>;
  generateFeedback(req: FeedbackRequest, signal?: AbortSignal): Promise<string>;
  chat(history: ChatMessage[], context: { courseTitle?: string }, signal?: AbortSignal): Promise<string>;
}

export type { AiTool };
