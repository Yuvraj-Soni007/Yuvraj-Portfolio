import { createCollectionHandlers } from "@/lib/admin-crud";
import { achievementCreateSchema } from "@/lib/validations/portfolio";

export const { GET, POST } = createCollectionHandlers("achievements", achievementCreateSchema);
