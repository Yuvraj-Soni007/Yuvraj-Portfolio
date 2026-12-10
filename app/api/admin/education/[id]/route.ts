import { createItemHandlers } from "@/lib/admin-crud";
import { educationUpdateSchema } from "@/lib/validations/portfolio";

export const { PATCH, DELETE } = createItemHandlers("education", educationUpdateSchema);
