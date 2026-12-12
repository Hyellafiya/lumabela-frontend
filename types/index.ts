export type ID = string;

export interface BankDetails {
  bank_name: string;
  account_number: string;
  account_name: string;
}

export interface Academy {
  id: ID;
  owner_id: ID;
  plan_id: ID;
  name: string;
  slug: string;
  description: string | null;
  logo_path: string | null;
  brand_color: string | null;
  status: "draft" | "published" | "suspended";
  created_at: string;
  updated_at: string;
  bank_details?: BankDetails | null;
  courses?: Course[];
}

export interface Course {
  id: ID;
  academy_id: ID;
  title: string;
  slug: string;
  description: string | null;
  price_minor: number;
  currency: "NGN" | string;
  status: "draft" | "published" | "archived";
  created_at: string;
  updated_at: string;
}

export interface Material {
  id: ID;
  academy_id: ID;
  course_id: ID;
  title: string;
  position: number;
  material_type: "file" | "link";
  storage_path: string | null;
  file_name: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  external_url: string | null;
  scheduled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Enrolment {
  id: ID;
  academy_id: ID;
  course_id: ID;
  student_id: ID;
  status: "pending" | "active" | "rejected";
  payment_reference: string | null;
  payment_claimed_at: string | null;
  enrolled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: ID;
  email?: string;
  full_name: string;
  avatar_url: string | null;
}
