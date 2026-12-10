import { createItemHandlers } from "@/lib/admin-crud";
import { experienceUpdateSchema } from "@/lib/validations/portfolio";

export const { PATCH, DELETE } = createItemHandlers("experience", experienceUpdateSchema);
