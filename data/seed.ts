import type {
  AppState, Course, Student, Teacher, Enrolment, ClassSession, Assignment, Submission, Quiz,
  QuizAttempt, Transaction, Conversation, Notification, Activity, Lesson, Section,
} from "@/types";
import { daysFromNow } from "@/lib/utils";

/* All names, figures and transactions below are fictional sample data for the prototype. */

const L = (id: string, title: string, durationMin: number, content: string, type: "text" | "video" = "text", videoUrl = ""): Lesson => ({
  id, title, type, content, videoUrl, durationMin, resources: [],
});
const S = (id: string, title: string, lessons: Lesson[]): Section => ({ id, title, lessons });

export const teachers: Teacher[] = [
  {
    id: "t_amara", name: "Amara Okafor", email: "amara@brightpath.academy", title: "Founder & Lead Mathematics Tutor",
    bio: "Fifteen years preparing senior secondary students for WAEC, NECO and JAMB mathematics. Believes every learner can master maths with the right sequence.",
    subjects: ["Mathematics", "Further Maths"], status: "active", role: "owner",
    permissions: { createCourses: true, editAllCourses: true, gradeWork: true, manageStudents: true, viewPayments: true, messageStudents: true, useAiStudio: true },
    courseIds: ["c_maths", "c_physics"], joinedAt: daysFromNow(-420),
  },
  {
    id: "t_david", name: "David Mensah", email: "david@brightpath.academy", title: "Software Engineering Instructor",
    bio: "Backend engineer turned educator. Teaches Python and data fundamentals through small, practical projects.",
    subjects: ["Python", "Data Analysis"], status: "active", role: "teacher",
    permissions: { createCourses: true, editAllCourses: false, gradeWork: true, manageStudents: false, viewPayments: false, messageStudents: true, useAiStudio: true },
    courseIds: ["c_python", "c_excel"], joinedAt: daysFromNow(-300),
  },
  {
    id: "t_sarah", name: "Sarah Whitfield", email: "sarah@brightpath.academy", title: "IELTS & Academic English Coach",
    bio: "Former examiner-trained English teacher who has coached hundreds of candidates through IELTS Academic writing and speaking.",
    subjects: ["IELTS", "English"], status: "active", role: "teacher",
    permissions: { createCourses: true, editAllCourses: false, gradeWork: true, manageStudents: true, viewPayments: false, messageStudents: true, useAiStudio: true },
    courseIds: ["c_ielts", "c_writing"], joinedAt: daysFromNow(-210),
  },
  {
    id: "t_tunde", name: "Tunde Bakare", email: "tunde@brightpath.academy", title: "Physics Teaching Assistant",
    bio: "Physics graduate supporting practical sessions and marking for the senior secondary physics cohort.",
    subjects: ["Physics"], status: "active", role: "assistant",
    permissions: { createCourses: false, editAllCourses: false, gradeWork: true, manageStudents: false, viewPayments: false, messageStudents: true, useAiStudio: false },
    courseIds: ["c_physics"], joinedAt: daysFromNow(-90),
  },
  {
    id: "t_lina", name: "Lina Haddad", email: "lina.haddad@example.com", title: "Creative Writing Facilitator",
    bio: "Novelist and workshop facilitator. Invited to co-teach the creative writing workshop.",
    subjects: ["Creative Writing"], status: "invited", role: "teacher",
    permissions: { createCourses: false, editAllCourses: false, gradeWork: true, manageStudents: false, viewPayments: false, messageStudents: true, useAiStudio: true },
    courseIds: ["c_writing"], joinedAt: daysFromNow(-3),
  },
];

export const courses: Course[] = [
  {
    id: "c_maths", title: "WAEC Mathematics Mastery", subtitle: "A structured 10-week path to a distinction in senior secondary maths.",
    description: "Work through every major topic on the WAEC mathematics syllabus with worked examples, timed practice and weekly live clinics. Each module ends with exam-style questions and model answers.",
    category: "Exam Preparation", level: "Intermediate", price: 2500000, instructorId: "t_amara", status: "published", coverPreset: "aurora", cover: null,
    objectives: ["Solve quadratic and simultaneous equations confidently", "Apply circle theorems and mensuration formulas", "Manage time across Paper 1 and Paper 2", "Interpret statistics and probability questions"],
    sections: [
      S("s_m1", "Number and Algebra", [
        L("l_m1", "Indices, surds and logarithms", 18, "Indices describe repeated multiplication. The laws of indices let us simplify expressions such as a^m × a^n = a^(m+n). Surds are irrational roots we keep in exact form, and logarithms are the inverse of exponentiation: if a^x = b then log_a(b) = x.\n\nIn the exam, most marks are lost through careless sign errors rather than misunderstanding. Write each step on a new line."),
        L("l_m2", "Quadratic equations", 24, "A quadratic equation has the form ax² + bx + c = 0. It can be solved by factorisation, completing the square, or the quadratic formula x = (−b ± √(b² − 4ac)) / 2a. The discriminant b² − 4ac tells you how many real roots exist.", "video", "https://www.youtube.com/watch?v=example-quadratics"),
        L("l_m3", "Simultaneous equations", 20, "Simultaneous equations are solved together because they share unknowns. Use elimination when coefficients line up neatly, and substitution when one equation is already solved for a variable."),
      ]),
      S("s_m2", "Geometry and Mensuration", [
        L("l_m4", "Circle theorems", 26, "The angle at the centre is twice the angle at the circumference. Angles in the same segment are equal, and opposite angles of a cyclic quadrilateral sum to 180°."),
        L("l_m5", "Surface area and volume", 22, "Learn the formulas for cylinders, cones, spheres and composite solids. Always convert units before substituting values."),
      ]),
      S("s_m3", "Statistics and Probability", [
        L("l_m6", "Mean, median and mode from grouped data", 19, "For grouped data, use the class midpoint as the representative value of each class. The mean is Σfx / Σf."),
        L("l_m7", "Probability fundamentals", 17, "Probability measures how likely an event is, from 0 to 1. For independent events, multiply probabilities; for mutually exclusive events, add them."),
      ]),
    ],
    createdAt: daysFromNow(-380), updatedAt: daysFromNow(-6),
  },
  {
    id: "c_python", title: "Foundations of Python Programming", subtitle: "Write real programs from your first week — no prior experience needed.",
    description: "A beginner-friendly introduction to programming with Python. Learners build five small projects, including a budget tracker and a quiz game, while learning variables, control flow, functions and data structures.",
    category: "Technology", level: "Beginner", price: 4500000, instructorId: "t_david", status: "published", coverPreset: "circuit", cover: null,
    objectives: ["Write and run Python scripts", "Use lists, dictionaries and loops", "Break problems into reusable functions", "Read and write files"],
    sections: [
      S("s_p1", "Getting started", [
        L("l_p1", "Installing Python and your editor", 12, "Install Python 3 from python.org and a code editor such as VS Code. Confirm the installation by running python --version in your terminal.", "video", "https://www.youtube.com/watch?v=example-setup"),
        L("l_p2", "Variables and data types", 21, "A variable is a name that refers to a value. Python's core types are int, float, str and bool. Use type() to inspect a value."),
      ]),
      S("s_p2", "Control flow", [
        L("l_p3", "Conditionals", 18, "if, elif and else let your program choose between paths. Conditions evaluate to True or False."),
        L("l_p4", "Loops", 23, "for loops iterate over sequences; while loops repeat until a condition becomes False. Avoid infinite loops by updating the loop variable."),
      ]),
      S("s_p3", "Functions and projects", [
        L("l_p5", "Writing functions", 25, "Functions package reusable logic. Define them with def, pass inputs as parameters, and return results."),
        L("l_p6", "Project: budget tracker", 40, "Combine input, lists and functions to build a command-line budget tracker that categorises spending."),
      ]),
    ],
    createdAt: daysFromNow(-280), updatedAt: daysFromNow(-12),
  },
  {
    id: "c_ielts", title: "IELTS Academic Writing", subtitle: "Task 1 and Task 2 strategies for Band 7 and above.",
    description: "Learn how examiners assess Task Achievement, Coherence and Cohesion, Lexical Resource and Grammatical Range. Includes annotated model essays and personalised feedback on four practice submissions.",
    category: "Languages", level: "Advanced", price: 3500000, instructorId: "t_sarah", status: "published", coverPreset: "paper", cover: null,
    objectives: ["Describe charts and processes accurately in Task 1", "Plan a clear Task 2 argument in five minutes", "Use cohesive devices naturally", "Avoid the most common grammar penalties"],
    sections: [
      S("s_i1", "Understanding the test", [
        L("l_i1", "How writing is scored", 15, "Each task is assessed against four criteria, each worth 25% of the band score. Task 2 contributes twice as much as Task 1 to your writing band."),
      ]),
      S("s_i2", "Task 1", [
        L("l_i2", "Describing line graphs", 22, "Start with a clear overview of the main trends before giving detail. Group data logically rather than describing every number."),
        L("l_i3", "Process diagrams", 18, "Use the passive voice and sequencing language to describe each stage of a process."),
      ]),
      S("s_i3", "Task 2", [
        L("l_i4", "Opinion essays", 27, "State your position clearly in the introduction and support it with two well-developed body paragraphs."),
        L("l_i5", "Discussion essays", 24, "Present both views fairly before giving your own opinion, if the question asks for it."),
      ]),
    ],
    createdAt: daysFromNow(-200), updatedAt: daysFromNow(-20),
  },
  {
    id: "c_physics", title: "Physics for Senior Secondary", subtitle: "Mechanics, waves and electricity with practical demonstrations.",
    description: "A concept-first physics course that connects formulas to everyday phenomena. Weekly practical sessions are run live and recorded for revision.",
    category: "Sciences", level: "Intermediate", price: 2000000, instructorId: "t_amara", status: "published", coverPreset: "orbit", cover: null,
    objectives: ["Resolve forces and apply Newton's laws", "Describe wave properties", "Analyse simple DC circuits"],
    sections: [
      S("s_ph1", "Mechanics", [
        L("l_ph1", "Motion and Newton's laws", 24, "Newton's second law states that the resultant force on an object equals its mass multiplied by its acceleration (F = ma)."),
        L("l_ph2", "Work, energy and power", 21, "Work is done when a force moves an object in the direction of the force. Power is the rate of doing work."),
      ]),
      S("s_ph2", "Electricity", [
        L("l_ph3", "Current, voltage and resistance", 20, "Ohm's law states V = IR for ohmic conductors at constant temperature."),
      ]),
    ],
    createdAt: daysFromNow(-160), updatedAt: daysFromNow(-30),
  },
  {
    id: "c_excel", title: "Data Analysis with Excel", subtitle: "From messy spreadsheets to clear business insights.",
    description: "Practical spreadsheet skills for small business owners and early-career analysts: cleaning data, formulas, pivot tables and dashboards.",
    category: "Business", level: "Beginner", price: 1500000, instructorId: "t_david", status: "published", coverPreset: "grid", cover: null,
    objectives: ["Clean and structure raw data", "Use XLOOKUP and conditional formulas", "Summarise data with pivot tables", "Build a one-page dashboard"],
    sections: [
      S("s_e1", "Working with data", [
        L("l_e1", "Tables and clean data", 16, "Convert ranges into tables so formulas and formatting expand automatically."),
        L("l_e2", "Essential formulas", 22, "SUMIFS, COUNTIFS and XLOOKUP answer most everyday business questions."),
      ]),
      S("s_e2", "Summarising", [
        L("l_e3", "Pivot tables", 25, "Pivot tables group and aggregate data without formulas. Drag fields into rows, columns and values."),
      ]),
    ],
    createdAt: daysFromNow(-120), updatedAt: daysFromNow(-9),
  },
  {
    id: "c_writing", title: "Creative Writing Workshop", subtitle: "Find your voice through short fiction and personal essays.",
    description: "A six-week workshop with weekly prompts, peer review circles and facilitator feedback.",
    category: "Arts & Humanities", level: "All levels", price: 1800000, instructorId: "t_sarah", status: "draft", coverPreset: "ember", cover: null,
    objectives: ["Develop a consistent writing habit", "Write vivid scenes with dialogue", "Give and receive constructive feedback"],
    sections: [
      S("s_w1", "Week one: noticing", [
        L("l_w1", "Writing from observation", 15, "Spend ten minutes observing a familiar place and record five details you have never noticed before."),
      ]),
    ],
    createdAt: daysFromNow(-14), updatedAt: daysFromNow(-2),
  },
];

const studentRows: [string, string, string, string, Student["status"], number][] = [
  ["s_chidi", "Chidinma Eze", "chidinma.eze@example.com", "Port Harcourt, NG", "active", -150],
  ["s_kofi", "Kofi Asante", "kofi.asante@example.com", "Accra, GH", "active", -140],
  ["s_zainab", "Zainab Bello", "zainab.bello@example.com", "Abuja, NG", "active", -132],
  ["s_emeka", "Emeka Nwosu", "emeka.nwosu@example.com", "Enugu, NG", "active", -120],
  ["s_aisha", "Aisha Mohammed", "aisha.m@example.com", "Kano, NG", "active", -110],
  ["s_james", "James Carter", "james.carter@example.com", "London, UK", "active", -96],
  ["s_wanjiru", "Wanjiru Kamau", "wanjiru.k@example.com", "Nairobi, KE", "active", -88],
  ["s_tolu", "Tolulope Adeyemi", "tolu.adeyemi@example.com", "Lagos, NG", "active", -75],
  ["s_ifeoma", "Ifeoma Obi", "ifeoma.obi@example.com", "Owerri, NG", "active", -62],
  ["s_daniel", "Daniel Osei", "daniel.osei@example.com", "Kumasi, GH", "suspended", -58],
  ["s_fatima", "Fatima Sule", "fatima.sule@example.com", "Kaduna, NG", "active", -44],
  ["s_priya", "Priya Raman", "priya.raman@example.com", "Toronto, CA", "active", -36],
  ["s_samuel", "Samuel Etim", "samuel.etim@example.com", "Uyo, NG", "active", -21],
  ["s_grace", "Grace Akpan", "grace.akpan@example.com", "Calabar, NG", "active", -12],
  ["s_yusuf", "Yusuf Danjuma", "yusuf.d@example.com", "Jos, NG", "invited", -4],
  ["s_ngozi", "Ngozi Uche", "ngozi.uche@example.com", "Port Harcourt, NG", "active", -2],
];

export const students: Student[] = studentRows.map(([id, name, email, location, status, d], i) => ({
  id, name, email, location, status, joinedAt: daysFromNow(d),
  phone: `+234 80${(31 + i) % 10}${(i * 7) % 10} ${100 + i * 37} ${2000 + i * 113}`.slice(0, 18),
  notes: "",
}));

const allLessons = (cid: string) => courses.find((c) => c.id === cid)!.sections.flatMap((s) => s.lessons.map((l) => l.id));
const enr = (id: string, studentId: string, courseId: string, d: number, frac: number, status: Enrolment["status"] = "active"): Enrolment => {
  const lessons = allLessons(courseId);
  const done = lessons.slice(0, Math.round(lessons.length * frac));
  return { id, studentId, courseId, enrolledAt: daysFromNow(d), status: frac >= 1 ? "completed" : status, completedLessonIds: done, lastLessonId: done[done.length - 1] };
};

export const enrolments: Enrolment[] = [
  enr("e1", "s_chidi", "c_maths", -148, 0.71), enr("e2", "s_chidi", "c_physics", -100, 0.34), enr("e3", "s_chidi", "c_python", -40, 0.17),
  enr("e4", "s_kofi", "c_python", -139, 1), enr("e5", "s_kofi", "c_excel", -60, 0.67),
  enr("e6", "s_zainab", "c_maths", -130, 0.86), enr("e7", "s_zainab", "c_physics", -90, 0.67),
  enr("e8", "s_emeka", "c_maths", -118, 0.43), enr("e9", "s_emeka", "c_python", -70, 0.5),
  enr("e10", "s_aisha", "c_ielts", -108, 0.8), enr("e11", "s_james", "c_ielts", -95, 0.6), enr("e12", "s_james", "c_excel", -50, 1),
  enr("e13", "s_wanjiru", "c_python", -86, 0.83), enr("e14", "s_wanjiru", "c_excel", -30, 0.33),
  enr("e15", "s_tolu", "c_maths", -74, 0.57), enr("e16", "s_tolu", "c_physics", -70, 0.33),
  enr("e17", "s_ifeoma", "c_ielts", -60, 0.4), enr("e18", "s_daniel", "c_python", -57, 0.17),
  enr("e19", "s_fatima", "c_maths", -43, 0.29), enr("e20", "s_priya", "c_ielts", -35, 0.2), enr("e21", "s_priya", "c_python", -33, 0.33),
  enr("e22", "s_samuel", "c_excel", -20, 0.33), enr("e23", "s_grace", "c_maths", -11, 0.14),
  enr("e24", "s_ngozi", "c_physics", -2, 0, "pending_payment"), enr("e25", "s_ngozi", "c_maths", -1, 0),
];

const cls = (id: string, title: string, courseId: string, teacherId: string, d: number, h: number, dur: number, desc: string, studentIds: string[], attendance: ClassSession["attendance"] = {}): ClassSession => ({
  id, title, courseId, teacherId, start: daysFromNow(d, h), durationMin: dur, meetingUrl: `https://meet.example.com/brightpath-${id}`, description: desc, studentIds, attendance,
});
const mathsStudents = ["s_chidi", "s_zainab", "s_emeka", "s_tolu", "s_fatima", "s_grace", "s_ngozi"];
const pyStudents = ["s_chidi", "s_kofi", "s_emeka", "s_wanjiru", "s_daniel", "s_priya"];
const ieltsStudents = ["s_aisha", "s_james", "s_ifeoma", "s_priya"];
const phyStudents = ["s_chidi", "s_zainab", "s_tolu", "s_ngozi"];
const excelStudents = ["s_kofi", "s_james", "s_wanjiru", "s_samuel"];

export const classes: ClassSession[] = [
  cls("k1", "Quadratics clinic", "c_maths", "t_amara", -7, 16, 60, "Live problem-solving on factorisation and the quadratic formula.", mathsStudents, { s_chidi: "present", s_zainab: "present", s_emeka: "late", s_tolu: "present", s_fatima: "absent", s_grace: "present" }),
  cls("k2", "Loops and iteration lab", "c_python", "t_david", -5, 18, 75, "Pair-programming exercises on for and while loops.", pyStudents, { s_chidi: "present", s_kofi: "present", s_emeka: "present", s_wanjiru: "present", s_daniel: "absent", s_priya: "late" }),
  cls("k3", "Task 1 line graph workshop", "c_ielts", "t_sarah", -2, 17, 60, "Writing overviews that examiners reward.", ieltsStudents, { s_aisha: "present", s_james: "present", s_ifeoma: "absent", s_priya: "present" }),
  cls("k4", "Circle theorems masterclass", "c_maths", "t_amara", 0, 16, 60, "Proofs and exam-style questions on circle theorems.", mathsStudents),
  cls("k5", "Pivot tables in practice", "c_excel", "t_david", 1, 18, 60, "Summarising a sample sales dataset with pivot tables.", excelStudents),
  cls("k6", "Newton's laws practical", "c_physics", "t_tunde", 2, 15, 90, "Demonstrations and worked examples on forces and motion.", phyStudents),
  cls("k7", "Opinion essay feedback session", "c_ielts", "t_sarah", 3, 17, 60, "Group review of anonymised Task 2 essays.", ieltsStudents),
  cls("k8", "Functions deep dive", "c_python", "t_david", 4, 18, 75, "Parameters, return values and scope.", pyStudents),
  cls("k9", "Statistics revision", "c_maths", "t_amara", 6, 16, 60, "Grouped data, cumulative frequency and probability.", mathsStudents),
  cls("k10", "Electric circuits lab", "c_physics", "t_tunde", 9, 15, 90, "Series and parallel circuits with virtual simulations.", phyStudents),
];

export const assignments: Assignment[] = [
  { id: "a1", title: "Quadratics problem set", courseId: "c_maths", instructions: "Solve all 12 questions in the attached worksheet. Show every step of your working. Questions 9–12 must be solved using the quadratic formula.", dueAt: daysFromNow(-3, 23, 59), maxPoints: 100, materials: [{ id: "m1", title: "Quadratics worksheet (PDF)", url: "https://example.com/quadratics-worksheet.pdf" }], status: "published", createdAt: daysFromNow(-12) },
  { id: "a2", title: "Budget tracker mini-project", courseId: "c_python", instructions: "Build a command-line budget tracker that lets a user add expenses, categorise them and print a monthly summary. Submit a link to your code and a short reflection.", dueAt: daysFromNow(4, 23, 59), maxPoints: 50, materials: [{ id: "m2", title: "Starter code repository", url: "https://example.com/budget-starter" }], status: "published", createdAt: daysFromNow(-6) },
  { id: "a3", title: "Task 2 opinion essay", courseId: "c_ielts", instructions: "Write at least 250 words responding to: 'Some people believe that university education should be free for everyone. To what extent do you agree or disagree?'", dueAt: daysFromNow(2, 23, 59), maxPoints: 9, materials: [], status: "published", createdAt: daysFromNow(-5) },
  { id: "a4", title: "Forces and motion worksheet", courseId: "c_physics", instructions: "Complete the free-body diagram exercises and the five calculation questions.", dueAt: daysFromNow(6, 23, 59), maxPoints: 40, materials: [], status: "published", createdAt: daysFromNow(-2) },
  { id: "a5", title: "Sales dashboard challenge", courseId: "c_excel", instructions: "Using the sample dataset, build a one-page dashboard with at least one pivot table and two charts.", dueAt: daysFromNow(-10, 23, 59), maxPoints: 30, materials: [{ id: "m3", title: "Sample sales dataset (XLSX)", url: "https://example.com/sales-sample.xlsx" }], status: "published", createdAt: daysFromNow(-24) },
  { id: "a6", title: "Statistics revision quiz pack", courseId: "c_maths", instructions: "Draft — practice pack for the statistics module.", dueAt: daysFromNow(12, 23, 59), maxPoints: 60, materials: [], status: "draft", createdAt: daysFromNow(-1) },
];

export const submissions: Submission[] = [
  { id: "sb1", assignmentId: "a1", studentId: "s_chidi", content: "All 12 questions solved — working attached in my notebook photos. Q11 gave me trouble with the negative discriminant.", submittedAt: daysFromNow(-4, 20), status: "graded", grade: 86, feedback: "Excellent working on Q1–8. On Q11, remember a negative discriminant means no real roots — say so explicitly." },
  { id: "sb2", assignmentId: "a1", studentId: "s_zainab", content: "Completed. I used factorisation where possible and the formula for the rest.", submittedAt: daysFromNow(-4, 18), status: "graded", grade: 94, feedback: "Clear, well-organised solutions. Great use of checking by substitution." },
  { id: "sb3", assignmentId: "a1", studentId: "s_emeka", content: "Submitted questions 1–10. Still working on 11 and 12.", submittedAt: daysFromNow(-3, 22), status: "submitted" },
  { id: "sb4", assignmentId: "a1", studentId: "s_tolu", content: "Here is my full problem set. I think I made an error in question 6.", submittedAt: daysFromNow(-3, 21), status: "submitted" },
  { id: "sb5", assignmentId: "a5", studentId: "s_kofi", content: "Dashboard link: https://example.com/kofi-dashboard — includes revenue by region and monthly trend charts.", submittedAt: daysFromNow(-11, 19), status: "graded", grade: 27, feedback: "Strong layout. Consider adding a slicer so viewers can filter by quarter." },
  { id: "sb6", assignmentId: "a5", studentId: "s_james", content: "Attached my workbook with pivot table and two charts.", submittedAt: daysFromNow(-10, 21), status: "graded", grade: 25, feedback: "Good start. Label your chart axes and remove the default gridlines for clarity." },
  { id: "sb7", assignmentId: "a3", studentId: "s_aisha", content: "In many countries, the cost of higher education has risen sharply... (262 words)", submittedAt: daysFromNow(-1, 16), status: "submitted" },
  { id: "sb8", assignmentId: "a2", studentId: "s_kofi", content: "Repository link: https://example.com/kofi-budget — added CSV export as an extra feature.", submittedAt: daysFromNow(-1, 14), status: "submitted" },
];

export const quizzes: Quiz[] = [
  {
    id: "q1", title: "Quadratic equations checkpoint", courseId: "c_maths", description: "Ten-minute check on solving and interpreting quadratics.", durationMin: 10, passMark: 60, status: "published", createdAt: daysFromNow(-20),
    questions: [
      { id: "qq1", prompt: "What are the roots of x² − 5x + 6 = 0?", options: ["x = 2 and x = 3", "x = −2 and x = −3", "x = 1 and x = 6", "x = −1 and x = 6"], correctIndex: 0, explanation: "(x − 2)(x − 3) = 0 gives x = 2 or x = 3." },
      { id: "qq2", prompt: "If the discriminant of a quadratic is negative, the equation has…", options: ["Two equal real roots", "Two distinct real roots", "No real roots", "Exactly one positive root"], correctIndex: 2, explanation: "b² − 4ac < 0 means the square root is not real." },
      { id: "qq3", prompt: "Which expression is the quadratic formula?", options: ["x = −b ± √(b² + 4ac) / 2a", "x = (−b ± √(b² − 4ac)) / 2a", "x = (b ± √(b² − 4ac)) / a", "x = −b / 2a"], correctIndex: 1, explanation: "The full formula divides the entire numerator by 2a." },
      { id: "qq4", prompt: "The sum of the roots of 2x² − 8x + 3 = 0 is…", options: ["−4", "4", "3/2", "8"], correctIndex: 1, explanation: "Sum of roots = −b/a = 8/2 = 4." },
    ],
  },
  {
    id: "q2", title: "Python basics", courseId: "c_python", description: "Variables, types and control flow.", durationMin: 12, passMark: 70, status: "published", createdAt: daysFromNow(-30),
    questions: [
      { id: "qp1", prompt: "What does type(3.0) return?", options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'number'>"], correctIndex: 1, explanation: "3.0 is a floating-point number." },
      { id: "qp2", prompt: "Which keyword defines a function?", options: ["func", "function", "def", "lambda only"], correctIndex: 2, explanation: "Functions are defined with def." },
      { id: "qp3", prompt: "What is printed by: print(len([1, 2, 3]))", options: ["2", "3", "[1, 2, 3]", "An error"], correctIndex: 1, explanation: "len returns the number of items." },
    ],
  },
  {
    id: "q3", title: "IELTS Task 1 vocabulary", courseId: "c_ielts", description: "Language for describing trends.", durationMin: 8, passMark: 60, status: "published", createdAt: daysFromNow(-15),
    questions: [
      { id: "qi1", prompt: "Which phrase best describes a sudden large increase?", options: ["Levelled off", "Rose gradually", "Surged", "Fluctuated"], correctIndex: 2, explanation: "'Surged' conveys a sharp, sudden rise." },
      { id: "qi2", prompt: "Where should the overview usually appear in Task 1?", options: ["At the very end only", "Immediately after the introduction", "It is optional", "In the conclusion of Task 2"], correctIndex: 1, explanation: "Placing it after the introduction makes the main trends clear early." },
    ],
  },
  {
    id: "q4", title: "Newton's laws quick check", courseId: "c_physics", description: "Draft quiz for the mechanics module.", durationMin: 10, passMark: 60, status: "draft", createdAt: daysFromNow(-1),
    questions: [
      { id: "qn1", prompt: "A 2 kg mass accelerates at 3 m/s². What is the resultant force?", options: ["1.5 N", "5 N", "6 N", "9 N"], correctIndex: 2, explanation: "F = ma = 2 × 3 = 6 N." },
    ],
  },
];

export const attempts: QuizAttempt[] = [
  { id: "at1", quizId: "q1", studentId: "s_chidi", score: 75, answers: [0, 2, 1, 0], completedAt: daysFromNow(-8) },
  { id: "at2", quizId: "q1", studentId: "s_zainab", score: 100, answers: [0, 2, 1, 1], completedAt: daysFromNow(-8) },
  { id: "at3", quizId: "q1", studentId: "s_emeka", score: 50, answers: [0, 1, 1, 0], completedAt: daysFromNow(-7) },
  { id: "at4", quizId: "q1", studentId: "s_tolu", score: 75, answers: [0, 2, 0, 1], completedAt: daysFromNow(-6) },
  { id: "at5", quizId: "q1", studentId: "s_fatima", score: 25, answers: [1, 2, 0, 0], completedAt: daysFromNow(-5) },
  { id: "at6", quizId: "q2", studentId: "s_kofi", score: 100, answers: [1, 2, 1], completedAt: daysFromNow(-25) },
  { id: "at7", quizId: "q2", studentId: "s_wanjiru", score: 67, answers: [1, 2, 0], completedAt: daysFromNow(-20) },
  { id: "at8", quizId: "q2", studentId: "s_priya", score: 100, answers: [1, 2, 1], completedAt: daysFromNow(-18) },
  { id: "at9", quizId: "q2", studentId: "s_chidi", score: 67, answers: [0, 2, 1], completedAt: daysFromNow(-12) },
  { id: "at10", quizId: "q3", studentId: "s_aisha", score: 100, answers: [2, 1], completedAt: daysFromNow(-10) },
  { id: "at11", quizId: "q3", studentId: "s_james", score: 50, answers: [2, 0], completedAt: daysFromNow(-9) },
];

/* Simulated transactions — generated deterministically across ~6 months. */
const priceOf = (cid: string) => courses.find((c) => c.id === cid)!.price;
export const transactions: Transaction[] = enrolments
  .map((e, i): Transaction => ({
    id: `tx_${i + 1}`, studentId: e.studentId, courseId: e.courseId, amount: priceOf(e.courseId), currency: "NGN",
    status: e.status === "pending_payment" ? "pending" : i === 17 ? "refunded" : "paid",
    method: (["card", "bank_transfer", "ussd"] as const)[i % 3],
    reference: `LMB-SAMPLE-${(48213 + i * 97).toString(36).toUpperCase()}`,
    createdAt: e.enrolledAt,
  }))
  .concat([
    { id: "tx_f1", studentId: "s_samuel", courseId: "c_python", amount: priceOf("c_python"), currency: "NGN", status: "failed", method: "card", reference: "LMB-SAMPLE-FAIL01", createdAt: daysFromNow(-19) },
    { id: "tx_f2", studentId: "s_grace", courseId: "c_physics", amount: priceOf("c_physics"), currency: "NGN", status: "failed", method: "ussd", reference: "LMB-SAMPLE-FAIL02", createdAt: daysFromNow(-9) },
  ])
  .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

export const conversations: Conversation[] = [
  {
    id: "cv1", participant: { id: "s_chidi", name: "Chidinma Eze", role: "student" }, unread: 2, studentUnread: 0,
    messages: [
      { id: "mg1", senderId: "s_chidi", body: "Good evening ma. For question 11 in the quadratics set, should we state 'no real roots' or leave it blank?", at: daysFromNow(-1, 19, 2) },
      { id: "mg2", senderId: "t_amara", body: "Good evening Chidinma. Always state it clearly — examiners award a mark for the conclusion.", at: daysFromNow(-1, 19, 20) },
      { id: "mg3", senderId: "s_chidi", body: "Thank you! Will the circle theorems class be recorded?", at: daysFromNow(0, 8, 41) },
      { id: "mg4", senderId: "s_chidi", body: "I may join 10 minutes late because of school.", at: daysFromNow(0, 8, 42) },
    ],
  },
  {
    id: "cv2", participant: { id: "t_david", name: "David Mensah", role: "teacher" }, unread: 1, studentUnread: 0,
    messages: [
      { id: "mg5", senderId: "t_david", body: "I've drafted the functions lesson. Could you review before I publish it?", at: daysFromNow(-1, 11, 5) },
      { id: "mg6", senderId: "t_amara", body: "Yes, I'll look at it this afternoon.", at: daysFromNow(-1, 11, 30) },
      { id: "mg7", senderId: "t_david", body: "Thanks. Also, Kofi submitted the budget tracker early — it's very good.", at: daysFromNow(0, 9, 12) },
    ],
  },
  {
    id: "cv3", participant: { id: "s_aisha", name: "Aisha Mohammed", role: "student" }, unread: 0, studentUnread: 0,
    messages: [
      { id: "mg8", senderId: "s_aisha", body: "I have submitted my Task 2 essay. Is 262 words okay?", at: daysFromNow(-1, 16, 40) },
      { id: "mg9", senderId: "t_amara", body: "Yes — anything above 250 is fine. Sarah will send feedback this week.", at: daysFromNow(-1, 17, 2) },
    ],
  },
  {
    id: "cv4", participant: { id: "t_sarah", name: "Sarah Whitfield", role: "teacher" }, unread: 0, studentUnread: 0,
    messages: [
      { id: "mg10", senderId: "t_sarah", body: "Lina accepted the co-teaching conversation. I've sent her the formal invite through Teachers.", at: daysFromNow(-3, 14, 10) },
      { id: "mg11", senderId: "t_amara", body: "Perfect, thank you Sarah.", at: daysFromNow(-3, 14, 33) },
    ],
  },
  {
    id: "cv5", participant: { id: "s_kofi", name: "Kofi Asante", role: "student" }, unread: 0, studentUnread: 0,
    messages: [
      { id: "mg12", senderId: "s_kofi", body: "Is there an advanced Python course coming after the foundations course?", at: daysFromNow(-6, 10, 0) },
      { id: "mg13", senderId: "t_amara", body: "We're planning one for next term. I'll let you know as soon as enrolment opens.", at: daysFromNow(-6, 12, 15) },
    ],
  },
];

export const notifications: Notification[] = [
  { id: "n1", title: "New enrolment", body: "Ngozi Uche enrolled in WAEC Mathematics Mastery.", at: daysFromNow(-1, 15), read: false, kind: "enrolment", href: "/studio/students", audience: "educator" },
  { id: "n2", title: "Submission received", body: "Kofi Asante submitted Budget tracker mini-project.", at: daysFromNow(-1, 14), read: false, kind: "submission", href: "/studio/assignments", audience: "educator" },
  { id: "n3", title: "Payment pending", body: "Sample payment from Ngozi Uche for Physics is awaiting confirmation.", at: daysFromNow(-2, 10), read: false, kind: "payment", href: "/studio/payments", audience: "educator" },
  { id: "n4", title: "Class starting today", body: "Circle theorems masterclass begins at 16:00.", at: daysFromNow(0, 7), read: true, kind: "class", href: "/studio/classes", audience: "educator" },
  { id: "n5", title: "Teacher invitation sent", body: "Lina Haddad has been invited to join as a teacher.", at: daysFromNow(-3, 14), read: true, kind: "system", href: "/studio/teachers", audience: "educator" },
  { id: "sn1", title: "Assignment graded", body: "Quadratics problem set — 86/100. Feedback from Amara Okafor.", at: daysFromNow(-2, 12), read: false, kind: "submission", href: "/learn/assignments", audience: "student" },
  { id: "sn2", title: "Class today", body: "Circle theorems masterclass begins at 16:00.", at: daysFromNow(0, 7), read: false, kind: "class", href: "/learn/schedule", audience: "student" },
  { id: "sn3", title: "New lesson available", body: "Probability fundamentals is now available in WAEC Mathematics Mastery.", at: daysFromNow(-4, 9), read: true, kind: "system", href: "/learn/courses", audience: "student" },
];

export const activities: Activity[] = [
  { id: "ac1", text: "Ngozi Uche enrolled in WAEC Mathematics Mastery", at: daysFromNow(-1, 15), kind: "enrolment" },
  { id: "ac2", text: "Kofi Asante submitted Budget tracker mini-project", at: daysFromNow(-1, 14), kind: "submission" },
  { id: "ac3", text: "Aisha Mohammed submitted Task 2 opinion essay", at: daysFromNow(-1, 16), kind: "submission" },
  { id: "ac4", text: "Sample payment of ₦25,000 recorded for WAEC Mathematics Mastery", at: daysFromNow(-1, 15), kind: "payment" },
  { id: "ac5", text: "David Mensah updated Foundations of Python Programming", at: daysFromNow(-2, 11), kind: "course" },
  { id: "ac6", text: "Task 1 line graph workshop completed — 3 of 4 attended", at: daysFromNow(-2, 18), kind: "class" },
  { id: "ac7", text: "Fatima Sule completed Quadratic equations checkpoint", at: daysFromNow(-5, 12), kind: "quiz" },
];

export const seedState = (): AppState => ({
  version: 1,
  session: { role: null, accountType: "academy", onboarded: false, studentId: "s_chidi" },
  academy: {
    id: "ac_brightpath", name: "Brightpath Academy", slug: "brightpath", tagline: "Exam-ready teaching for ambitious learners.",
    description: "Brightpath Academy is an online academy for secondary school students and young professionals. We combine structured courses, small live classes and personal feedback to help learners prepare for exams and build practical skills.",
    category: "Exam preparation & tutoring", location: "Port Harcourt, Nigeria", email: "hello@brightpath.academy", phone: "+234 803 000 0000", website: "brightpath.academy",
    logo: null, cover: null, coverPreset: "aurora", primaryColor: "#0f6b55", accentColor: "#f2a33a", fontStyle: "serif",
    enrolment: "open", visibility: "public", published: true, currency: "NGN", showTeachers: true, updatedAt: daysFromNow(-6),
  },
  courses, students, enrolments, teachers, classes, assignments, submissions, quizzes, attempts, transactions,
  conversations, notifications, aiSaved: [], activities,
  settings: {
    profile: { name: "Amara Okafor", email: "amara@brightpath.academy", title: "Founder & Lead Mathematics Tutor", bio: teachers[0].bio, phone: "+234 803 000 0000" },
    notifications: { enrolments: true, submissions: true, payments: true, messages: true, weeklyDigest: true, productUpdates: false },
    privacy: { showStudentCount: true, allowStudentMessages: true, shareAnonymousAnalytics: false, aiUsesCourseContentOnly: true },
    preferences: { language: "English (UK)", timezone: "Africa/Lagos (WAT)", dateFormat: "DD/MM/YYYY", weekStart: "monday" },
    ai: { monthlyCredits: 500, used: 138, reviewBeforePublish: true },
    plan: "growth",
    payment: { provider: "Sample gateway (prototype)", payoutAccount: "0123456789", payoutBank: "Sample Bank", testMode: true, collectTax: false },
  },
});

/** Sample academies that exist only to make the public academy directory feel alive. */
export const sampleAcademySlugs = ["brightpath"];
