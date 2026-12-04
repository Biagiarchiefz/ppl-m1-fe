import { useState } from "react";
import { permissionRegistryKeys, reviewAction } from "../services/permissions.service";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { toast } from "../../../store";
import type { ActionDialog } from "../../../types";

// Tab "Aksi": kosakata standar + aksi kustom usulan modul; super admin menyetujui/menolak.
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
