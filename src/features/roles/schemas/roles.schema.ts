import { z } from "zod";
import { codeField, requiredText } from "../../../utils/validators";
import type { RoleForm } from "../../../types";

// Form tambah peran: kode, nama, deskripsi. Hak akses diatur di halaman terpisah.
export const roleSchema = () =>
  z.object({
    code: codeField(),
    name: requiredText(),
    description: z.string(),
  }) satisfies z.ZodType<RoleForm, RoleForm>;
