import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { permissionRegistryKeys, proposeAction, reviewAction } from "../services/permissions.service";
import { actionSchema } from "../schemas/permissions.schema";
import { newActionIssues } from "../contract";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { applyServerErrors } from "../../../utils/formErrors";
import { toast } from "../../../store";
import type { ActionDialog, ActionForm, PermissionActionRecord, RegistryContext } from "../../../types";

// Tab "Aksi": kosakata standar + aksi kustom; modul mengusulkan, super admin menyetujui/menolak.
export function useActionsTab() {
  const [dialog, setDialog] = useState<ActionDialog>(null);
  const review = useApiMutation(
    ({ code, decision }: { code: string; decision: "approve" | "reject" }) => reviewAction(code, decision),
    [permissionRegistryKeys.all],
  );

  function onDone(message: string) {
    setDialog(null);
    toast.success(message);
  }

  return { dialog, setDialog, closeDialog: () => setDialog(null), onDone, review: review.mutateAsync };
}

// Usulan aksi kustom eksplisit (tanpa harus langsung mendaftarkan hak akses). `resubmit` berisi
// aksi yang ditolak: kode dan modulnya tetap, artinya diisi ulang.
export function useActionForm(
  ownModule: string | null,
  ctx: Pick<RegistryContext, "actions">,
  onSaved: (message: string) => void,
  resubmit?: PermissionActionRecord,
) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ActionForm>({
    defaultValues: { module: resubmit?.module ?? ownModule ?? "", code: resubmit?.code ?? "", description: "" },
    resolver: zodResolver(actionSchema(ctx)),
  });
  const code = useWatch({ control, name: "code" });
  // Peringatan (mirip aksi lain) tidak menghalangi, tetapi ditampilkan agar salah ketik tertangkap.
  const warnings = code ? newActionIssues(code, ctx).filter((i) => i.level === "warning") : [];

  const mutation = useApiMutation(
    (form: ActionForm) => proposeAction({ module: form.module, code: form.code, description: form.description.trim() }),
    [permissionRegistryKeys.all],
  );

  const onSubmit = handleSubmit(async (form) => {
    try {
      await mutation.mutateAsync(form);
      onSaved(`Aksi "${form.code}" ${resubmit ? "diajukan ulang" : "diusulkan"} dan menunggu persetujuan super admin.`);
    } catch (err) {
      applyServerErrors(err, setError);
    }
  });

  return { register, control, errors, warnings, error: errors.root?.server?.message, loading: mutation.isPending, onSubmit };
}
