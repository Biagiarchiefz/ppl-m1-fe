import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createRole, roleKeys } from "../services/roles.service";
import { roleSchema } from "../schemas/roles.schema";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { applyServerErrors } from "../../../utils/formErrors";
import type { Role, RoleForm } from "../../../types";

// Tambah peran (POST /roles) tanpa hak akses. Setelah tersimpan, pemanggil membuka
// halaman atur hak akses, karena daftar hak akses lintas modul terlalu panjang untuk modal.
export function useRoleForm(onCreated: (role: Role) => void) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RoleForm>({
    defaultValues: { code: "", name: "", description: "" },
    resolver: zodResolver(roleSchema()),
  });

  const mutation = useApiMutation(
    (form: RoleForm) =>
      createRole({
        code: form.code,
        name: form.name,
        // Deskripsi bertipe string (tidak nullable) di backend; kosong = tidak dikirim.
        description: form.description.trim() || undefined,
        permission_codes: [],
      }),
    [roleKeys.all],
  );

  const onSubmit = handleSubmit(async (form) => {
    try {
      onCreated(await mutation.mutateAsync(form));
    } catch (err) {
      applyServerErrors(err, setError);
    }
  });

  return {
    register,
    control,
    errors,
    error: errors.root?.server?.message,
    loading: mutation.isPending,
    onSubmit,
  };
}
