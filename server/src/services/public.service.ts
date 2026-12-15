import { catalogRepository } from '../repositories/catalog.repository';

export const publicService = {
  getLandingOverview() {
    return catalogRepository.getPublicLandingOverview();
  },
};
