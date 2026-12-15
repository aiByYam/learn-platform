import { CourseLevel, CourseStatus, Prisma, RoleName } from '@prisma/client';
import { prisma } from '../prisma/client';
import type { CourseQueryInput } from '../validators/course.validator';

export const catalogRepository = {
  async getPublicLandingOverview() {
    const [categories, featuredCourses, courseCount, studentCount, instructorCount] =
      await Promise.all([
        prisma.category.findMany({
          orderBy: { name: 'asc' },
          include: {
            _count: {
              select: {
                courses: {
                  where: { status: CourseStatus.PUBLISHED },
                },
              },
            },
          },
        }),
        prisma.course.findMany({
          where: { status: CourseStatus.PUBLISHED },
          take: 3,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            title: true,
            titleMy: true,
            slug: true,
            subtitle: true,
            subtitleMy: true,
            thumbnailUrl: true,
            level: true,
            language: true,
            durationMinutes: true,
            isFree: true,
            price: true,
            category: {
              select: { id: true, name: true, nameMy: true, slug: true },
            },
            instructor: {
              select: { id: true, fullName: true, avatarUrl: true },
            },
            _count: {
              select: { enrollments: true, sections: true },
            },
          },
        }),
        prisma.course.count({ where: { status: CourseStatus.PUBLISHED } }),
        prisma.user.count({ where: { role: { name: RoleName.STUDENT }, isActive: true } }),
        prisma.user.count({
          where: {
            role: { name: RoleName.INSTRUCTOR },
            instructorStatus: 'APPROVED',
            isActive: true,
          },
        }),
      ]);

    return {
      stats: {
        publishedCourses: courseCount,
        activeStudents: studentCount,
        approvedInstructors: instructorCount,
      },
      categories: categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        nameMy: cat.nameMy,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        courseCount: cat._count.courses,
      })),
      featuredCourses: featuredCourses.map((course) => ({
        ...course,
        price: Number(course.price),
      })),
    };
  },

  async findCategories() {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            courses: { where: { status: CourseStatus.PUBLISHED } },
          },
        },
      },
    });
    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      nameMy: c.nameMy,
      slug: c.slug,
      description: c.description,
      icon: c.icon,
      courseCount: c._count.courses,
    }));
  },

  async findPublishedCourses(query: CourseQueryInput) {
    const where: Prisma.CourseWhereInput = {
      status: CourseStatus.PUBLISHED,
    };

    if (query.category) {
      where.category = { slug: query.category };
    }
    if (query.level) {
      where.level = query.level as CourseLevel;
    }
    if (query.language) {
      where.language = query.language;
    }
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { titleMy: { contains: query.search, mode: 'insensitive' } },
        { subtitle: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [items, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          titleMy: true,
          slug: true,
          subtitle: true,
          subtitleMy: true,
          thumbnailUrl: true,
          level: true,
          language: true,
          durationMinutes: true,
          isFree: true,
          price: true,
          category: {
            select: { id: true, name: true, nameMy: true, slug: true },
          },
          instructor: {
            select: { id: true, fullName: true, avatarUrl: true },
          },
          reviews: {
            select: { rating: true },
          },
          _count: {
            select: { enrollments: true, sections: true },
          },
        },
      }),
      prisma.course.count({ where }),
    ]);

    return {
      items: items.map((course) => {
        const ratingCount = course.reviews.length;
        const avgRating =
          ratingCount > 0
            ? Number(
                (
                  course.reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount
                ).toFixed(1),
              )
            : null;
        const { reviews: _reviews, ...rest } = course;
        return {
          ...rest,
          price: Number(course.price),
          avgRating,
          reviewCount: ratingCount,
        };
      }),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  findCourseBySlug(slug: string) {
    return prisma.course.findUnique({
      where: { slug },
      include: {
        category: {
          select: { id: true, name: true, nameMy: true, slug: true },
        },
        instructor: {
          select: { id: true, fullName: true, avatarUrl: true, bio: true },
        },
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: {
              orderBy: { orderIndex: 'asc' },
              select: {
                id: true,
                title: true,
                titleMy: true,
                durationSeconds: true,
                orderIndex: true,
                isFreePreview: true,
                videoUrl: true,
              },
            },
          },
        },
        reviews: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            user: {
              select: { id: true, fullName: true, avatarUrl: true },
            },
          },
        },
        _count: {
          select: { enrollments: true, quizzes: true, assignments: true },
        },
      },
    });
  },

  findCourseById(id: string) {
    return prisma.course.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        titleMy: true,
        slug: true,
        status: true,
        instructorId: true,
      },
    });
  },
};
