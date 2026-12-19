import type { KeyboardEvent } from "react";
import { Globe } from "lucide-react";
import { Controller } from "react-hook-form";
import Modal, { ModalFooter } from "../../../components/common/Modal/Modal";
import Input from "../../../components/common/Input/Input";
import Textarea from "../../../components/common/Textarea/Textarea";
import Select, { type SelectOption } from "../../../components/common/Select/Select";
import Button from "../../../components/common/Button/Button";
import Alert from "../../../components/common/Alert/Alert";
import { ContractIssues } from "./ContractIssues";
import { useDomainForm } from "../hooks/useDomainForm";
import type { RegistryContext } from "../../../types";

const CODE_HINT = "Nama fungsi bisnis, bukan kode modul/repositori. Contoh: logistics, inventory.";

interface DomainInlineFormProps {
  module: string;
  ctx: Pick<RegistryContext, "domains">;
  onCreated: (code: string) => void;
  onCancel: () => void;
}

/**
 * Form ringkas "+ Domain baru" di dalam form hak akses. Bukan <form> (tidak boleh
 * bersarang), jadi Enter ditangkap di sini agar tidak mengirim form hak akses.
 */
export const DomainInlineForm = ({ module, ctx, onCreated, onCancel }: DomainInlineFormProps) => {
  const { control, register, errors, warnings, error, loading, submit } = useDomainForm(module, ctx, onCreated);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
    }
  }

  return (
    <div onKeyDown={onKeyDown} className="flex animate-muncul flex-col gap-3 rounded-card motion-reduce:animate-none border border-brand-accent/40 bg-brand-primary-soft/40 p-3 sm:col-span-2">
      <p className="text-xs font-semibold tracking-wide text-text-strong uppercase">Domain baru untuk modul {module}</p>
      {error && <Alert>{error}</Alert>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Controller
          control={control}
          name="code"
          render={({ field }) => (
            <Input label="Kode domain" id="inline-domain-code" name={field.name} ref={field.ref} value={field.value} onBlur={field.onBlur} onChange={(e) => field.onChange(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder="mis. logistics" error={errors.code?.message} hint={CODE_HINT} />
          )}
        />
        <Input label="Nama domain" id="inline-domain-name" placeholder="mis. Logistik & Pengiriman" error={errors.name?.message} {...register("name")} />
      </div>
      <ContractIssues issues={warnings} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="subtle" size="sm" onClick={onCancel}>
          Batal
        </Button>
        <Button type="button" size="sm" loading={loading} onClick={submit} className="sm:w-auto">
          {loading ? "Menyimpan..." : "Simpan domain"}
        </Button>
      </div>
    </div>
  );
};

interface DomainFormModalProps {
  /** Modul admin; null = super admin memilih modul pemilik. */
  ownModule: string | null;
  moduleOptions: SelectOption[];
  ctx: Pick<RegistryContext, "domains">;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export const DomainFormModal = ({ ownModule, moduleOptions, ctx, onClose, onSaved }: DomainFormModalProps) => {
  const { control, register, errors, warnings, error, loading, submit } = useDomainForm(ownModule ?? "", ctx, (code) =>
    onSaved(`Domain ${code} didaftarkan dan langsung aktif.`),
  );

  return (
    <Modal title="Daftarkan domain bisnis" description="Domain menjadi segmen pertama slug dan hanya bisa dipakai modul pemiliknya." icon={Globe} size="md" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex flex-col gap-4"
        noValidate
      >
        {error && <Alert>{error}</Alert>}
        {ownModule ? (
          <p className="text-sm text-text-muted">
            Modul pemilik: <code className="font-mono text-text-default">{ownModule}</code>
          </p>
        ) : (
          <Controller
            control={control}
            name="module"
            render={({ field }) => (
              <Select label="Modul pemilik" id="domain-module" value={field.value} placeholder="Pilih modul" options={moduleOptions} onChange={field.onChange} error={errors.module?.message} />
            )}
          />
        )}
        <Controller
          control={control}
          name="code"
          render={({ field }) => (
            <Input label="Kode domain" id="domain-code" name={field.name} ref={field.ref} value={field.value} onBlur={field.onBlur} onChange={(e) => field.onChange(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder="mis. logistics" error={errors.code?.message} hint={CODE_HINT} />
          )}
        />
        <ContractIssues issues={warnings} />
        <Input label="Nama domain" id="domain-name" placeholder="mis. Logistik & Pengiriman" error={errors.name?.message} {...register("name")} />
        <Textarea
          label="Cakupan fungsi (opsional)"
          id="domain-description"
          rows={3}
          placeholder="mis. Pengiriman, gudang, dan pelacakan barang dari unit usaha ke pelanggan."
          error={errors.description?.message}
          hint="Jelaskan proses bisnis apa saja yang masuk domain ini. Tekan Enter untuk baris baru."
          {...register("description")}
        />
        <ModalFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={loading} className="sm:w-auto">
            {loading ? "Menyimpan..." : "Daftarkan domain"}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};
