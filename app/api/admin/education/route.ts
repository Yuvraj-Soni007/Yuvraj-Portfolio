import { createCollectionHandlers } from "@/lib/admin-crud";
import { educationCreateSchema } from "@/lib/validations/portfolio";

export const { GET, POST } = createCollectionHandlers("education", educationCreateSchema);
