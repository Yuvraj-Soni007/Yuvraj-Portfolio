import { createItemHandlers } from "@/lib/admin-crud";
import { certificateUpdateSchema } from "@/lib/validations/portfolio";

export const { PATCH, DELETE } = createItemHandlers("certificates", certificateUpdateSchema);
