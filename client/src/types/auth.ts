export type RoleName = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
export type InstructorApprovalStatus = 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  role: RoleName;
  instructorStatus: InstructorApprovalStatus;
  languagePreference: 'en' | 'my';
  themePreference: 'light' | 'dark';
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface LandingCategory {
  id: string;
  name: string;
  nameMy: string;
  slug: string;
  description: string | null;
  icon: string | null;
  courseCount: number;
}

export interface LandingCourse {
  id: string;
  title: string;
  titleMy: string | null;
  slug: string;
  subtitle: string | null;
  subtitleMy: string | null;
  level: string;
  language: string;
  durationMinutes: number;
  isFree: boolean;
  price: number;
  category: {
    id: string;
    name: string;
    nameMy: string;
    slug: string;
  };
  instructor: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
  _count: {
    enrollments: number;
    sections: number;
  };
}

export interface LandingOverview {
  stats: {
    publishedCourses: number;
    activeStudents: number;
    approvedInstructors: number;
  };
  categories: LandingCategory[];
  featuredCourses: LandingCourse[];
}
