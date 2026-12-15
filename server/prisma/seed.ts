import 'dotenv/config';
import {
  CourseLevel,
  CourseStatus,
  InstructorApprovalStatus,
  PrismaClient,
  QuestionType,
  RoleName,
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function hashSeedPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

async function main() {
  console.info('Seeding LearnHub database...');

  // 1. Roles
  const roleDefinitions: Array<{ name: RoleName; description: string }> = [
    { name: RoleName.STUDENT, description: 'Enrolled learner with access to courses, quizzes, and certificates' },
    { name: RoleName.INSTRUCTOR, description: 'Course creator and grader (requires admin approval)' },
    { name: RoleName.ADMIN, description: 'Platform administrator with full governance access' },
  ];

  const roles: Record<RoleName, string> = {
    STUDENT: '',
    INSTRUCTOR: '',
    ADMIN: '',
  };

  for (const roleDef of roleDefinitions) {
    const role = await prisma.role.upsert({
      where: { name: roleDef.name },
      update: { description: roleDef.description },
      create: roleDef,
    });
    roles[roleDef.name] = role.id;
  }

  // 2. Seed Admin Account (username: admin, hashed initial password)
  const adminInitialSecret = process.env.SEED_ADMIN_PASSWORD ?? '120405';
  const adminPasswordHash = await hashSeedPassword(adminInitialSecret);

  const adminUser = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      roleId: roles.ADMIN,
      isActive: true,
      isEmailVerified: true,
      passwordHash: adminPasswordHash,
    },
    create: {
      username: 'admin',
      email: 'admin@learnhub.edu',
      fullName: 'LearnHub Administrator',
      passwordHash: adminPasswordHash,
      roleId: roles.ADMIN,
      isActive: true,
      isEmailVerified: true,
      instructorStatus: InstructorApprovalStatus.APPROVED,
      languagePreference: 'en',
      themePreference: 'light',
    },
  });

  // 3. Sample Approved Instructor & Student for curriculum data
  const sampleInstructorHash = await hashSeedPassword(
    process.env.SEED_SAMPLE_PASSWORD ?? 'InstructorPass!2026',
  );
  const sampleStudentHash = await hashSeedPassword(
    process.env.SEED_SAMPLE_PASSWORD ?? 'StudentPass!2026',
  );

  const instructor = await prisma.user.upsert({
    where: { username: 'dr_thura' },
    update: {},
    create: {
      username: 'dr_thura',
      email: 'thura@learnhub.edu',
      fullName: 'Dr. Thura Aung',
      bio: 'Senior Computer Science Educator specializing in Full-Stack Systems and Applied AI.',
      passwordHash: sampleInstructorHash,
      roleId: roles.INSTRUCTOR,
      isActive: true,
      isEmailVerified: true,
      instructorStatus: InstructorApprovalStatus.APPROVED,
      languagePreference: 'en',
    },
  });

  const student = await prisma.user.upsert({
    where: { username: 'su_myat' },
    update: {},
    create: {
      username: 'su_myat',
      email: 'sumyat@learnhub.edu',
      fullName: 'Su Myat Noe',
      passwordHash: sampleStudentHash,
      roleId: roles.STUDENT,
      isActive: true,
      isEmailVerified: true,
      instructorStatus: InstructorApprovalStatus.NONE,
      languagePreference: 'my',
    },
  });

  // 4. Categories (Bilingual EN / MY)
  const categoryData = [
    {
      name: 'Computer Science',
      nameMy: 'ကွန်ပျူတာသိပ္ပံ',
      slug: 'computer-science',
      description: 'Software engineering, algorithms, databases, and cloud architecture.',
      icon: 'Code2',
    },
    {
      name: 'Business & Economics',
      nameMy: 'စီးပွားရေးနှင့် စီမံခန့်ခွဲမှု',
      slug: 'business-economics',
      description: 'Finance, strategy, entrepreneurship, and organizational leadership.',
      icon: 'Briefcase',
    },
    {
      name: 'Design & Editorial',
      nameMy: 'ဒီဇိုင်းနှင့် စာတည်းဖြတ်မှု',
      slug: 'design-editorial',
      description: 'Typography, editorial systems, UI craft, and visual communication.',
      icon: 'PenTool',
    },
    {
      name: 'Languages & Humanities',
      nameMy: 'ဘာသာစကားနှင့် လူမှုသိပ္ပံ',
      slug: 'languages-humanities',
      description: 'Academic writing, Myanmar literature, and bilingual communication.',
      icon: 'BookOpen',
    },
  ];

  const categoriesBySlug: Record<string, string> = {};
  for (const cat of categoryData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        nameMy: cat.nameMy,
        description: cat.description,
        icon: cat.icon,
      },
      create: cat,
    });
    categoriesBySlug[cat.slug] = saved.id;
  }

  // 5. Sample Published Course + Sections + Lessons + Quiz + Assignment
  const course = await prisma.course.upsert({
    where: { slug: 'foundations-of-modern-web-engineering' },
    update: {},
    create: {
      title: 'Foundations of Modern Web Engineering',
      titleMy: 'ခေတ်မီဝဘ်အင်ဂျင်နီယာပညာ အခြေခံ',
      slug: 'foundations-of-modern-web-engineering',
      subtitle: 'Master TypeScript, relational data modeling, and accessible bilingual interfaces.',
      subtitleMy: 'TypeScript၊ ဒေတာဘေ့စ်တည်ဆောက်ပုံနှင့် ဘာသာစကားနှစ်မျိုးသုံး UI များကို ကျွမ်းကျင်စွာလေ့လာပါ။',
      description:
        'A rigorous, project-based curriculum covering HTTP architecture, relational PostgreSQL design, and editorial-grade React interfaces.',
      descriptionMy:
        'HTTP စနစ်၊ PostgreSQL ဒေတာဘေ့စ်ဒီဇိုင်းနှင့် React အသုံးပြုပုံများကို လက်တွေ့ပရောဂျက်များဖြင့် သင်ကြားပေးမည့် သင်တန်းဖြစ်ပါသည်။',
      level: CourseLevel.INTERMEDIATE,
      language: 'en',
      isFree: true,
      price: 0,
      status: CourseStatus.PUBLISHED,
      durationMinutes: 240,
      instructorId: instructor.id,
      categoryId: categoriesBySlug['computer-science'],
      sections: {
        create: [
          {
            title: 'Architecture & Type Safety',
            titleMy: 'စနစ်ဗိသုကာနှင့် Type Safety',
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: 'HTTP Semantics and Layered APIs',
                  titleMy: 'HTTP စနစ်နှင့် အလွှာလိုက် API တည်ဆောက်ပုံ',
                  content: 'Explore routes, controllers, services, and repository boundaries.',
                  contentMy: 'Routes, Controllers, Services နှင့် Repositories တို့၏ တာဝန်ခွဲဝေမှုကို လေ့လာပါ။',
                  durationSeconds: 780,
                  orderIndex: 1,
                  isFreePreview: true,
                },
                {
                  title: 'Relational Modeling with Prisma & PostgreSQL',
                  titleMy: 'Prisma နှင့် PostgreSQL ဒေတာမော်ဒယ်တည်ဆောက်ခြင်း',
                  content: 'Design normalized tables with foreign keys, indexes, and safe migrations.',
                  contentMy: 'Foreign keys နှင့် indexes များကို စနစ်တကျတည်ဆောက်နည်းကို လေ့လာပါ။',
                  durationSeconds: 960,
                  orderIndex: 2,
                  isFreePreview: false,
                },
              ],
            },
          },
        ],
      },
    },
  });

  const existingQuiz = await prisma.quiz.findFirst({
    where: { courseId: course.id },
  });

  if (!existingQuiz) {
    await prisma.quiz.create({
      data: {
        courseId: course.id,
        title: 'Module 1 Architecture Check',
        titleMy: 'အခန်း (၁) စနစ်ဗိသုကာ စစ်ဆေးမှု',
        description: 'Verify your understanding of layered backends and authentication cookies.',
        timeLimitMinutes: 10,
        passingScore: 70,
        maxAttempts: 3,
        isPublished: true,
        questions: {
          create: [
            {
              type: QuestionType.MCQ,
              prompt: 'Which cookie flag prevents client-side JavaScript from reading JWT cookies?',
              promptMy: 'Client-side JavaScript မှ JWT cookie ကို ဖတ်ရှုခြင်းမှ မည်သည့် flag က ကာကွယ်ပေးသနည်း။',
              points: 2,
              orderIndex: 1,
              options: {
                create: [
                  { text: 'HttpOnly', textMy: 'HttpOnly', isCorrect: true, orderIndex: 1 },
                  { text: 'Max-Age', textMy: 'Max-Age', isCorrect: false, orderIndex: 2 },
                  { text: 'Domain', textMy: 'Domain', isCorrect: false, orderIndex: 3 },
                ],
              },
            },
            {
              type: QuestionType.TRUE_FALSE,
              prompt: 'Video binary blobs should be stored directly inside PostgreSQL tables.',
              promptMy: 'ဗီဒီယိုဖိုင်များကို PostgreSQL table ထဲတွင် တိုက်ရိုက်သိမ်းဆည်းသင့်သည်။',
              points: 1,
              orderIndex: 2,
              options: {
                create: [
                  { text: 'True', textMy: 'မှန်', isCorrect: false, orderIndex: 1 },
                  { text: 'False', textMy: 'မှား', isCorrect: true, orderIndex: 2 },
                ],
              },
            },
          ],
        },
      },
    });
  }

  const existingAssignment = await prisma.assignment.findFirst({
    where: { courseId: course.id },
  });

  if (!existingAssignment) {
    await prisma.assignment.create({
      data: {
        courseId: course.id,
        title: 'Entity Relationship Diagram & API Contract',
        titleMy: 'ဒေတာဘေ့စ်ပုံစံနှင့် API စာချုပ် ရေးဆွဲခြင်း',
        description: 'Upload a PDF summarizing your normalized schema and endpoint contracts.',
        descriptionMy: 'သင်တည်ဆောက်ထားသော Schema နှင့် API endpoint များကို PDF ဖြင့် တင်ပြပါ။',
        maxPoints: 100,
        allowResubmission: true,
      },
    });
  }

  // 6. Enrollment & Announcement & System Settings
  await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: student.id,
        courseId: course.id,
      },
    },
    update: {},
    create: {
      userId: student.id,
      courseId: course.id,
      progressPercent: 50,
    },
  });

  const existingAnnouncement = await prisma.announcement.findFirst({
    where: { title: 'Welcome to LearnHub Academic Term 2026' },
  });

  if (!existingAnnouncement) {
    await prisma.announcement.create({
      data: {
        title: 'Welcome to LearnHub Academic Term 2026',
        titleMy: 'LearnHub ၂၀၂၆ ပညာသင်နှစ်မှ ကြိုဆိုပါသည်',
        content:
          'Bilingual courses in English and Myanmar are now open for enrollment across all faculties.',
        contentMy:
          'အင်္ဂလိပ်နှင့် မြန်မာ နှစ်ဘာသာဖြင့် သင်ကြားမည့် သင်တန်းများကို ယခု စတင်အပ်နှံနိုင်ပါပြီ။',
        authorId: adminUser.id,
        isPinned: true,
      },
    });
  }

  await prisma.systemSetting.upsert({
    where: { key: 'platform_name' },
    update: {},
    create: { key: 'platform_name', value: 'LearnHub' },
  });

  await prisma.systemSetting.upsert({
    where: { key: 'require_instructor_approval' },
    update: {},
    create: { key: 'require_instructor_approval', value: 'true' },
  });

  console.info('LearnHub database seed completed successfully.');
}

main()
  .catch((error) => {
    console.error('Database seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
