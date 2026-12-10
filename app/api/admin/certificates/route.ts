import { createCollectionHandlers } from "@/lib/admin-crud";
import { certificateCreateSchema } from "@/lib/validations/portfolio";

export const { GET, POST } = createCollectionHandlers("certificates", certificateCreateSchema);
