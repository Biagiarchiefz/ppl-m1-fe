import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createDomain, permissionRegistryKeys } from "../services/permissions.service";
import { domainSchema } from "../schemas/permissions.schema";
import { newDomainIssues } from "../contract";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { applyServerErrors } from "../../../utils/formErrors";
import type { DomainForm, RegistryContext } from "../../../types";

// Daftarkan domain bisnis baru milik satu modul (MVP: langsung aktif bila lolos validasi).
// Dipakai modal di tab Domain dan form ringkas "+ Domain baru" di form hak akses;
// karena form ringkas berada di dalam <form> lain, `submit` dipanggil manual (bukan onSubmit).
export function useDomainForm(module: string, ctx: Pick<RegistryContext, "domains">, onCreated: (code: string) => void) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DomainForm>({
    defaultValues: { module, code: "", name: "", description: "" },
    resolver: zodResolver(domainSchema(ctx)),
  });
  const code = useWatch({ control, name: "code" });
  // Peringatan (mis. mirip domain lain) tidak menghalangi simpan, tetapi ditampilkan.
  const warnings = code ? newDomainIssues(code, ctx).filter((i) => i.level === "warning") : [];

  const mutation = useApiMutation(
    (form: DomainForm) => createDomain({ module: form.module, code: form.code, name: form.name.trim(), description: form.description.trim() || null }),
    [permissionRegistryKeys.all],
  );

  const submit = handleSubmit(async (form) => {
    try {
      await mutation.mutateAsync(form);
      onCreated(form.code);
    } catch (err) {
      applyServerErrors(err, setError);
    }
  });

  return {
    register,
    control,
    errors,
    warnings,
    error: errors.root?.server?.message,
    loading: mutation.isPending,
    submit: () => void submit(),
  };
}
