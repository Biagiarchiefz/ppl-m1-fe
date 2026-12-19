import { Shield } from "lucide-react";
import { Controller } from "react-hook-form";
import Modal, { ModalFooter } from "../../../components/common/Modal/Modal";
import Input from "../../../components/common/Input/Input";
import Button from "../../../components/common/Button/Button";
import Alert from "../../../components/common/Alert/Alert";
import { useRoleForm } from "../hooks/useRoleForm";
import type { Role } from "../../../types";

interface RoleFormModalProps {
  onClose: () => void;
  /** Dipanggil dengan peran baru; pemanggil lalu membuka halaman atur hak akses. */
  onCreated: (role: Role) => void;
}

// Tambah peran: hanya data peran. Hak akses dipilih di langkah berikutnya (halaman sendiri).
const RoleFormModal = ({ onClose, onCreated }: RoleFormModalProps) => {
  const { register, control, errors, error, loading, onSubmit } = useRoleForm(onCreated);

  return (
    <Modal
      title="Tambah peran"
      description="Isi data peran. Setelah disimpan, Anda langsung diarahkan untuk memilih hak aksesnya."
      icon={Shield}
      size="md"
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <Controller
          control={control}
          name="code"
          render={({ field }) => (
            <Input
              label="Kode peran"
              id="role-code"
              name={field.name}
              ref={field.ref}
              value={field.value}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(e.target.value.toLowerCase())}
              placeholder="mis. kasir-toko"
              error={errors.code?.message}
              hint="Huruf kecil, angka, - atau _. Tidak bisa diubah."
            />
          )}
        />
        <Input label="Nama peran" id="role-name" placeholder="mis. Kasir Toko" error={errors.name?.message} {...register("name")} />
        <Input label="Deskripsi (opsional)" id="role-desc" placeholder="Tugas peran ini" error={errors.description?.message} {...register("description")} />
        <ModalFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={loading} className="sm:w-auto">
            {loading ? "Menyimpan..." : "Simpan & atur hak akses"}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default RoleFormModal;
