import { useState, type ReactNode } from "react";
import { Check, ClipboardCheck, X } from "lucide-react";
import Modal, { ModalFooter } from "../../../components/common/Modal/Modal";
import Button from "../../../components/common/Button/Button";
import Alert from "../../../components/common/Alert/Alert";
import { errorMessage } from "../../../services/api";
import type { ReviewDecision } from "../../../types";

interface ReviewDialogProps {
  title: string;
  /** Ringkasan yang ditinjau: slug/kode, nama, modul, dst. */
  summary: ReactNode;
  descriptionLabel: string;
  description: string;
  /** Akibat tiap keputusan, tampil di bawah deskripsi. */
  consequences: Record<ReviewDecision, string>;
  onDecide: (decision: ReviewDecision) => Promise<unknown>;
  onClose: () => void;
  onDone: (decision: ReviewDecision) => void;
}

// Dialog tinjau ajuan (hak akses / aksi kustom): baca deskripsi lengkap dulu, lalu
// putuskan Tolak atau Setujui. Galat dari backend tampil di dalam dialog.
const ReviewDialog = ({ title, summary, descriptionLabel, description, consequences, onDecide, onClose, onDone }: ReviewDialogProps) => {
  const [pending, setPending] = useState<ReviewDecision | null>(null);
  const [error, setError] = useState("");

  async function decide(decision: ReviewDecision) {
    setPending(decision);
    setError("");
    try {
      await onDecide(decision);
      onDone(decision);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(null);
    }
  }

  return (
    <Modal title={title} icon={ClipboardCheck} size="md" onClose={onClose}>
      <div className="flex flex-col gap-4">
        {error && <Alert>{error}</Alert>}
        <div className="text-sm">{summary}</div>
        <div className="border-l-2 border-brand-primary/40 pl-3">
          <p className="text-[11px] font-semibold tracking-[0.04em] text-text-subtle uppercase">{descriptionLabel}</p>
          <p className="mt-0.5 max-h-56 overflow-y-auto text-sm leading-6 whitespace-pre-line text-text-default">
            {description || <em className="text-text-subtle">Tanpa deskripsi.</em>}
          </p>
        </div>
        <ul className="flex flex-col gap-1.5 rounded-field bg-neutral-bg px-3 py-2.5 text-xs leading-5 text-text-muted">
          <li><span className="font-semibold text-success">Setujui:</span> {consequences.approve}</li>
          <li><span className="font-semibold text-danger">Tolak:</span> {consequences.reject}</li>
        </ul>
      </div>
      <ModalFooter>
        {/* Tanpa tombol Batal: dialog ditutup lewat ✕, Esc, atau klik di luar. Dua tombol sama
            lebar memenuhi footer: Tolak (garis) di kiri, Setujui (tombol utama) di kanan.
            Ponsel: bertumpuk, Setujui di atas (ModalFooter memakai flex-col-reverse). */}
        <Button type="button" variant="dangerOutline" onClick={() => decide("reject")} loading={pending === "reject"} disabled={pending !== null} className="sm:flex-1">
          {pending !== "reject" && <X size={16} strokeWidth={1.8} aria-hidden />}
          {pending === "reject" ? "Menolak..." : "Tolak"}
        </Button>
        <Button type="button" onClick={() => decide("approve")} loading={pending === "approve"} disabled={pending !== null} className="sm:flex-1">
          {pending !== "approve" && <Check size={16} strokeWidth={1.8} aria-hidden />}
          {pending === "approve" ? "Menyetujui..." : "Setujui"}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default ReviewDialog;
