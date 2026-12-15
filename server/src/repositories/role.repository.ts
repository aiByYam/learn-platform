import { RoleName } from '@prisma/client';
import { prisma } from '../prisma/client';

export const roleRepository = {
  findByName(name: RoleName) {
    return prisma.role.findUnique({
      where: { name },
    });
  },
};
