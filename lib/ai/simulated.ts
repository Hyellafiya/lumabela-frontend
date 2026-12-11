import type { AiProvider, ChatMessage, FeedbackRequest, LessonRequest, NotesRequest, QuizRequest } from "./types";
import type { QuizQuestion } from "@/types";
import { uid } from "@/lib/utils";

/** Deterministic-ish pseudo random so regenerate gives a different, but plausible, variant. */
function rng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
const pick = <T,>(r: () => number, arr: T[]) => arr[Math.floor(r() * arr.length)];
function shuffle<T>(r: () => number, arr: T[]) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((res, rej) => {
    const t = setTimeout(res, ms);
    signal?.addEventListener("abort", () => { clearTimeout(t); rej(new DOMException("Cancelled", "AbortError")); });
  });
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const stems = [
  (t: string) => `Which statement best describes the core idea of ${t}?`,
  (t: string) => `A learner is applying ${t} to a new problem. What should they do first?`,
  (t: string) => `Which of these is a common misconception about ${t}?`,
  (t: string) => `What is the main benefit of understanding ${t} well?`,
  (t: string) => `Which example correctly demonstrates ${t}?`,
  (t: string) => `When reviewing work on ${t}, which error should a teacher look out for most?`,
  (t: string) => `Which term is most closely related to ${t}?`,
  (t: string) => `How would you explain ${t} to a beginner in one sentence?`,
];

export const simulatedProvider: AiProvider = {
  name: "Lumabela simulated assistant",
  simulated: true,

  async generateQuiz({ topic, level, count, difficulty }: QuizRequest, signal) {
    await wait(1400 + count * 120, signal);
    const r = rng(Date.now());
    const t = topic.trim() || "the topic";
    return shuffle(r, stems).slice(0, Math.min(count, stems.length)).concat(Array.from({ length: Math.max(0, count - stems.length) }, () => stems[0])).map((stem): QuizQuestion => {
      const correct = pick(r, [
        `It connects the key principles of ${t} to clear, step-by-step reasoning.`,
        `Identify what is given, what is asked, and which rule of ${t} applies.`,
        `Applying ${t} correctly depends on checking each step against the definition.`,
      ]);
      const distractors = shuffle(r, [
        `It is only useful for memorising facts, not for solving problems.`,
        `Skip the setup and guess the answer from the options.`,
        `${cap(t)} never changes, so examples are unnecessary.`,
        `It only applies at an advanced level, not at ${level.toLowerCase()} level.`,
        `Any answer is acceptable as long as it is long enough.`,
      ]).slice(0, 3);
      const options = shuffle(r, [correct, ...distractors]);
      return {
        id: uid("qq"),
        prompt: `${stem(t)}${difficulty === "hard" ? " Justify your choice." : ""}`,
        options,
        correctIndex: options.indexOf(correct),
        explanation: `Draft explanation: the correct option reflects how ${t} is applied in practice at ${level.toLowerCase()} level. Review and adjust to match your teaching.`,
      };
    });
  },

  async generateNotes({ topic, level, format }: NotesRequest, signal) {
    await wait(1600, signal);
    const t = topic.trim() || "Your topic";
    const r = rng(Date.now());
    const hooks = ["Start with the big picture before the details.", "Connect each idea to an everyday example.", "Practise little and often rather than all at once."];
    if (format === "revision") {
      return `# ${cap(t)} — revision sheet\nLevel: ${level}\n\n## Must-know points\n- Definition: write ${t} in your own words in one sentence.\n- Key rule or formula, and when it applies.\n- Two worked examples: one straightforward, one with a twist.\n\n## Common mistakes\n- Rushing the setup and misreading what is asked.\n- Mixing up similar terms — make a two-column comparison.\n\n## Quick self-check\n1. Can I explain ${t} to a friend without notes?\n2. Can I solve a past question in under five minutes?\n3. Do I know why each step works?\n\nTip: ${pick(r, hooks)}`;
    }
    const body = format === "detailed"
      ? `## 1. What is ${t}?\nIntroduce the idea, define key vocabulary and explain why it matters to learners at ${level.toLowerCase()} level.\n\n## 2. Core principles\n- Principle one, with a short example.\n- Principle two, and how it builds on the first.\n- Principle three, including the main exception to watch for.\n\n## 3. Worked example\nWalk through a typical problem step by step, explaining the reasoning behind each step rather than just the answer.\n\n## 4. Real-world connection\nShow where ${t} appears outside the classroom — at work, in exams or in daily life.\n\n## 5. Practice\n- Three short practice questions of increasing difficulty.\n- One open-ended reflection question.\n\n## Summary\n${pick(r, hooks)} Revisit these notes after the next lesson.`
      : `## Overview\n${cap(t)} is a foundational idea at ${level.toLowerCase()} level. These notes summarise what learners need to know.\n\n## Key points\n- The definition and the vocabulary that comes with it.\n- The main rule, method or process.\n- One worked example and one common mistake.\n\n## Takeaway\n${pick(r, hooks)}`;
    return `# ${cap(t)}\n\n${body}`;
  },

  async generateLessonPlan({ topic, level, durationMin, style }: LessonRequest, signal) {
    await wait(1700, signal);
    const t = topic.trim() || "the topic";
    const blocks = style === "workshop" ? [["Hook & challenge", 0.1], ["Mini demonstration", 0.15], ["Guided practice in pairs", 0.35], ["Independent task", 0.25], ["Share & reflect", 0.15]]
      : style === "flipped" ? [["Check pre-lesson video understanding", 0.15], ["Clarify misconceptions", 0.2], ["Collaborative problem solving", 0.4], ["Exit ticket", 0.1], ["Preview next topic", 0.15]]
      : [["Starter question", 0.1], ["Explain the concept", 0.3], ["Worked examples", 0.25], ["Practice questions", 0.25], ["Recap & homework", 0.1]];
    const rows = blocks.map(([name, f]) => `- **${name}** — ${Math.max(3, Math.round(durationMin * (f as number)))} min`).join("\n");
    return `# Lesson plan: ${cap(t)}\nLevel: ${level} · Duration: ${durationMin} minutes · Style: ${style}\n\n## Learning objectives\nBy the end of this lesson, learners will be able to:\n1. Explain ${t} in their own words.\n2. Apply ${t} to a familiar problem.\n3. Spot and correct a common mistake.\n\n## Lesson flow\n${rows}\n\n## Materials\n- Slides or whiteboard notes\n- Practice worksheet (3–5 questions)\n- Exit ticket question\n\n## Differentiation\n- Support: provide a partially completed worked example.\n- Stretch: ask learners to write their own exam-style question.\n\n## Assessment\nUse the exit ticket to check understanding, then adjust the next lesson.`;
  },

  async generateFeedback({ studentName, assignmentTitle, submission, grade, maxPoints, tone }: FeedbackRequest, signal) {
    await wait(1300, signal);
    const first = studentName.split(" ")[0] || "there";
    const pct = grade != null && maxPoints ? Math.round((grade / maxPoints) * 100) : null;
    const words = submission.trim().split(/\s+/).filter(Boolean).length;
    const open = tone === "formal" ? `Dear ${first},` : tone === "direct" ? `${first},` : `Hi ${first},`;
    const praise = pct == null || pct >= 70 ? `you've shown a solid grasp of the main ideas in “${assignmentTitle}”` : `you've made a genuine start on “${assignmentTitle}”`;
    const next = pct != null && pct < 60 ? "Focus first on the core method — rework one example step by step and compare it with the model solution." : "To push this further, explain the reasoning behind each step, not just the final answer.";
    return `${open}\n\n${tone === "encouraging" ? "Great effort — " : ""}${praise}.${words < 40 ? " Your answer is quite brief, so adding more detail would help me see your thinking." : " Your answer is well developed and easy to follow."}\n\nWhat went well:\n- Clear structure and relevant points.\n- Good use of the terminology from class.\n\nWhat to improve:\n- ${next}\n- Check your work once more for small slips before submitting.\n\n${tone === "formal" ? "Kind regards," : "Keep going!"}`;
  },

  async chat(history: ChatMessage[], { courseTitle }, signal) {
    await wait(900 + Math.random() * 600, signal);
    const q = history[history.length - 1]?.content.toLowerCase() ?? "";
    const c = courseTitle ? `“${courseTitle}”` : "your course";
    if (/outline|structure|module|section/.test(q)) return `Here's a draft structure for ${c}:\n\n1. Foundations — key vocabulary and the big picture\n2. Core skills — the main methods, with worked examples\n3. Application — realistic problems and case studies\n4. Practice & assessment — quizzes, an assignment and a review session\n\nWould you like me to suggest lessons for any of these sections?`;
    if (/price|pricing|charge/.test(q)) return `For ${c}, consider anchoring the price to the outcome learners get. A common approach: a lower introductory price for the first cohort, then raise it once you have results to share. Check what comparable courses in your market charge, and remember you can offer a free first lesson as a preview.`;
    if (/engag|motivat|drop|complete/.test(q)) return `A few ideas to improve engagement in ${c}:\n\n- Keep lessons under 15 minutes and end each with a quick check question.\n- Schedule a weekly live class for questions.\n- Send a short reminder to students who haven't logged in for 5 days.\n- Celebrate milestones (first quiz passed, halfway point).`;
    if (/quiz|assess|test/.test(q)) return `You could add a short quiz after each section of ${c} (5–8 questions) and one cumulative quiz at the end. Mix recall questions with application questions. The Quiz Generator in AI Studio can draft questions for you to review.`;
    if (/description|market|title/.test(q)) return `Draft description for ${c}:\n\n"A practical, step-by-step course that takes you from the fundamentals to confident application. Learn through short lessons, worked examples and regular practice, with feedback from your teacher along the way."\n\nEdit it to reflect your own voice and the specific results learners can expect.`;
    return `Good question. For ${c}, I'd suggest starting with what learners should be able to do at the end, then working backwards to the lessons, practice and assessments that get them there. Tell me a bit more — who the learners are and how much time they have — and I can draft something more specific.`;
  },
};
