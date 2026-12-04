import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createModule, permissionRegistryKeys, updateModule } from "../services/permissions.service";
import { listUsers, userKeys } from "../../users/services/users.service";
import { moduleSchema } from "../schemas/permissions.schema";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { applyServerErrors } from "../../../utils/formErrors";
import { toast } from "../../../store";
import type { ModuleDialog, ModuleForm, PermissionModule } from "../../../types";

// Tab "Modul" (khusus super admin): modul pengaju dan admin modulnya.
export function useModulesTab() {
  const [dialog, setDialog] = useState<ModuleDialog>(null);

  function onSaved(message: string) {
    setDialog(null);
    toast.success(message);
  }

  return { dialog, setDialog, closeDialog: () => setDialog(null), onSaved };
}

// Akun admin modul dibuat dulu di menu Pengguna, lalu ditunjuk di sini.
// [ASUMSI] cukup 100 akun aktif pertama untuk pilihan (batas per_page backend).
const USER_FILTER = { page: 1, per_page: 100, is_active: true };

export function useModuleForm(module: PermissionModule | null, existingCodes: string[], onSaved: (message: string) => void) {
  const isEdit = module !== null;
  const users = useQuery({ queryKey: userKeys.list(USER_FILTER), queryFn: () => listUsers(USER_FILTER), select: (r) => r.data });
  const userOptions = (users.data ?? []).map((u) => ({ value: String(u.id), label: `${u.name} (${u.email})` }));

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ModuleForm>({
    defaultValues: { code: module?.code ?? "", name: module?.name ?? "", adminUserId: module?.admin_user_id ? String(module.admin_user_id) : "" },
    resolver: zodResolver(moduleSchema(isEdit, existingCodes)),
  });

  const mutation = useApiMutation((form: ModuleForm): Promise<unknown> => {
    const adminUserId = form.adminUserId ? Number(form.adminUserId) : null;
    // Nama admin hanya untuk data contoh (mock); backend mengambilnya dari tabel pengguna.
    const adminName = users.data?.find((u) => u.id === adminUserId)?.name ?? null;
    return module
      ? updateModule(module.code, { name: form.name.trim(), admin_user_id: adminUserId }, adminName)
      : createModule({ code: form.code, name: form.name.trim(), admin_user_id: adminUserId }, adminName);
  }, [permissionRegistryKeys.all]);

  const onSubmit = handleSubmit(async (form) => {
    try {
      await mutation.mutateAsync(form);
      onSaved(module ? `Modul ${module.code} diperbarui.` : `Modul ${form.code} ditambahkan.`);
    } catch (err) {
      applyServerErrors(err, setError, { admin_user_id: "adminUserId" });
    }
  });

  return {
    isEdit,
    register,
    control,
    errors,
    userOptions,
    usersLoading: users.isPending,
    error: errors.root?.server?.message,
    loading: mutation.isPending,
    onSubmit,
  };
}
