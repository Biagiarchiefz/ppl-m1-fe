import { useState, type ChangeEvent } from "react";
import { permissionRegistryKeys, registerPermissions } from "../services/permissions.service";
import { examplePayload, hasError, validatePayloadText } from "../contract";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { ApiError, errorMessage } from "../../../services/api";
import type { RegistryContext, RegistryReference } from "../../../types";
import type { RegistryAccess } from "./useRegistry";

const MAX_FILE_BYTES = 512 * 1024;

// Impor payload JSON registrasi (Bagian 4.2): tempel atau unggah, diperiksa langsung
// terhadap checklist Bagian 4.4/5.1, lalu dikirim sekaligus (atomik).
export function usePermissionImport(
  access: RegistryAccess,
  reference: RegistryReference,
  ctx: RegistryContext,
  onSaved: (message: string) => void,
) {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [serverError, setServerError] = useState("");
  const [serverFields, setServerFields] = useState<string[]>([]);

  const moduleCodes = reference.modules.map((m) => m.code);
  const validation = text.trim() ? validatePayloadText(text, ctx, access.ownModule, moduleCodes) : null;
  const entries = validation?.entries ?? [];
  const errorCount = entries.filter((e) => hasError(e.issues)).length + (validation && hasError(validation.issues) ? 1 : 0);
  const warningCount = entries.filter((e) => !hasError(e.issues) && e.issues.length > 0).length;
  const validCount = entries.filter((e) => !hasError(e.issues)).length;
  const canSubmit = validation?.payload != null && entries.length > 0 && errorCount === 0;

  const mutation = useApiMutation(registerPermissions, [permissionRegistryKeys.all]);

  function changeText(value: string) {
    setText(value);
    setServerError("");
    setServerFields([]);
  }

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // berkas yang sama bisa dipilih ulang
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setServerError("Berkas terlalu besar (maksimal 512 KB).");
      return;
    }
    setFileName(file.name);
    changeText(await file.text());
  }

  // Contoh memakai modul & domain milik akun ini agar langsung relevan.
  function fillExample() {
    const module = access.ownModule ?? reference.modules[0]?.code ?? "nama-modul";
    const domain = reference.domains.find((d) => d.module === module && d.status === "active")?.code ?? "domain-anda";
    setFileName("");
    changeText(JSON.stringify(examplePayload(module, domain), null, 2));
  }

  async function submit() {
    if (!canSubmit || !validation?.payload) return;
    try {
      const result = await mutation.mutateAsync(validation.payload);
      const pending = result.registered.filter((p) => p.status === "pending").length;
      onSaved(
        `${result.registered.length} hak akses didaftarkan` + (pending > 0 ? `; ${pending} menunggu persetujuan aksi kustom.` : "."),
      );
    } catch (err) {
      setServerError(errorMessage(err));
      setServerFields(err instanceof ApiError && err.fields ? Object.entries(err.fields).map(([field, msg]) => `${field}: ${msg}`) : []);
    }
  }

  return {
    text,
    changeText,
    fileName,
    onFile,
    fillExample,
    validation,
    entries,
    errorCount,
    warningCount,
    validCount,
    canSubmit,
    serverError,
    serverFields,
    loading: mutation.isPending,
    submit,
  };
}
