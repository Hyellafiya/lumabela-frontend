// Lumabela domain model — frontend prototype.
// Shapes mirror the blueprint's logical schema so a real backend can replace local state later.

export type ID = string;
export type Currency = "NGN" | "USD" | "GBP" | "GHS" | "KES";

export type EnrolmentMode = "open" | "approval" | "invite";
export type Visibility = "public" | "unlisted" | "private";

export interface Academy {
  id: ID;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category: string;
  location: string;
  email: string;
  phone: string;
  website: string;
  logo: string | null; // data URL (local upload)
  cover: string | null; // data URL (local upload)
  coverPreset: string;
  primaryColor: string; // hex
  accentColor: string; // hex
  fontStyle: "serif" | "sans";
  enrolment: EnrolmentMode;
  visibility: Visibility;
  published: boolean;
  currency: Currency;
  showTeachers: boolean;
  updatedAt: string;
}

export interface Resource {
  id: ID;
  title: string;
  url: string;
}

export interface Lesson {
  id: ID;
  title: string;
  type: "text" | "video";
  content: string;
  videoUrl: string;
  durationMin: number;
  resources: Resource[];
}

export interface Section {
  id: ID;
  title: string;
  lessons: Lesson[];
}

export type CourseStatus = "draft" | "published";

export interface Course {
  id: ID;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "All levels";
  price: number; // minor units
  instructorId: ID;
  status: CourseStatus;
  coverPreset: string;
  cover: string | null;
  objectives: string[];
  sections: Section[];
  createdAt: string;
  updatedAt: string;
}

export type StudentStatus = "active" | "invited" | "suspended";

export interface Student {
  id: ID;
  name: string;
  email: string;
  phone: string;
  location: string;
  status: StudentStatus;
  joinedAt: string;
  notes: string;
}

export interface Enrolment {
  id: ID;
  studentId: ID;
  courseId: ID;
  enrolledAt: string;
  status: "active" | "completed" | "pending_payment";
  completedLessonIds: ID[];
  lastLessonId?: ID;
}

export type TeacherStatus = "active" | "invited" | "deactivated";
export type TeacherRole = "owner" | "teacher" | "assistant";

export interface TeacherPermissions {
  createCourses: boolean;
  editAllCourses: boolean;
  gradeWork: boolean;
  manageStudents: boolean;
  viewPayments: boolean;
  messageStudents: boolean;
  useAiStudio: boolean;
}

export interface Teacher {
  id: ID;
  name: string;
  email: string;
  title: string;
  bio: string;
  subjects: string[];
  status: TeacherStatus;
  role: TeacherRole;
  permissions: TeacherPermissions;
  courseIds: ID[];
  joinedAt: string;
}

export type AttendanceMark = "present" | "late" | "absent";

export interface ClassSession {
  id: ID;
  title: string;
  courseId: ID;
  teacherId: ID;
  start: string;
  durationMin: number;
  meetingUrl: string;
  description: string;
  studentIds: ID[];
  attendance: Record<ID, AttendanceMark>;
}

export interface Assignment {
  id: ID;
  title: string;
  courseId: ID;
  instructions: string;
  dueAt: string;
  maxPoints: number;
  materials: Resource[];
  status: "draft" | "published";
  createdAt: string;
}

export interface Submission {
  id: ID;
  assignmentId: ID;
  studentId: ID;
  content: string;
  submittedAt: string;
  status: "submitted" | "graded";
  grade?: number;
  feedback?: string;
}

export interface QuizQuestion {
  id: ID;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: ID;
  title: string;
  courseId: ID;
  description: string;
  durationMin: number;
  passMark: number;
  status: "draft" | "published";
  questions: QuizQuestion[];
  createdAt: string;
}

export interface QuizAttempt {
  id: ID;
  quizId: ID;
  studentId: ID;
  score: number; // percent
  answers: number[];
  completedAt: string;
}

export type TxStatus = "paid" | "pending" | "failed" | "refunded";

export interface Transaction {
  id: ID;
  studentId: ID;
  courseId: ID;
  amount: number; // minor units
  currency: Currency;
  status: TxStatus;
  method: "card" | "bank_transfer" | "ussd";
  reference: string;
  createdAt: string;
}

export interface Participant {
  id: ID;
  name: string;
  role: "owner" | "teacher" | "student";
}

export interface Message {
  id: ID;
  senderId: ID;
  body: string;
  at: string;
}

export interface Conversation {
  id: ID;
  participant: Participant; // the other party, from the educator's perspective
  messages: Message[];
  unread: number;
  studentUnread: number;
}

export interface Notification {
  id: ID;
  title: string;
  body: string;
  at: string;
  read: boolean;
  kind: "enrolment" | "submission" | "payment" | "message" | "system" | "class";
  href: string;
  audience: "educator" | "student";
}

export type AiTool = "quiz" | "notes" | "lesson" | "course" | "feedback";

export interface AiSaved {
  id: ID;
  tool: AiTool;
  title: string;
  content: string;
  createdAt: string;
}

export interface Activity {
  id: ID;
  text: string;
  at: string;
  kind: "enrolment" | "submission" | "payment" | "course" | "class" | "quiz";
}

export type PlanId = "starter" | "growth" | "academy";

export interface Settings {
  profile: { name: string; email: string; title: string; bio: string; phone: string };
  notifications: {
    enrolments: boolean;
    submissions: boolean;
    payments: boolean;
    messages: boolean;
    weeklyDigest: boolean;
    productUpdates: boolean;
  };
  privacy: {
    showStudentCount: boolean;
    allowStudentMessages: boolean;
    shareAnonymousAnalytics: boolean;
    aiUsesCourseContentOnly: boolean;
  };
  preferences: { language: string; timezone: string; dateFormat: string; weekStart: "monday" | "sunday" };
  ai: { monthlyCredits: number; used: number; reviewBeforePublish: boolean };
  plan: PlanId;
  payment: { provider: string; payoutAccount: string; payoutBank: string; testMode: boolean; collectTax: boolean };
}

export interface Session {
  role: "educator" | "student" | null;
  accountType: "tutor" | "academy" | "training" | "school";
  onboarded: boolean;
  studentId: ID;
}

export interface AppState {
  version: number;
  session: Session;
  academy: Academy;
  courses: Course[];
  students: Student[];
  enrolments: Enrolment[];
  teachers: Teacher[];
  classes: ClassSession[];
  assignments: Assignment[];
  submissions: Submission[];
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  transactions: Transaction[];
  conversations: Conversation[];
  notifications: Notification[];
  aiSaved: AiSaved[];
  activities: Activity[];
  settings: Settings;
}
