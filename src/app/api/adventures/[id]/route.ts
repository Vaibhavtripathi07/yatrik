import { createItemHandlers } from '@/lib/catalog-handlers';
export const { GET, PATCH, DELETE } = createItemHandlers('adventures', 'adventure');
