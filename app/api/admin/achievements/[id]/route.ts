import { createItemHandlers } from "@/lib/admin-crud";
import { achievementUpdateSchema } from "@/lib/validations/portfolio";

export const { PATCH, DELETE } = createItemHandlers("achievements", achievementUpdateSchema);
