import { createCollectionHandlers } from "@/lib/admin-crud";
import { experienceCreateSchema } from "@/lib/validations/portfolio";

export const { GET, POST } = createCollectionHandlers("experience", experienceCreateSchema);
