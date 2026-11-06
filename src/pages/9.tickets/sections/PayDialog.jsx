/* Ticket Pay Dialog */
// PesaPal's own page inside a dialog (the same window the voting page uses).
import PesapalStep from "@/pages/6.voting/sections/campaignDetail/PesapalStep";
import Modal from "@/components/ui/Modal";

export default function PayDialog({ checkout, onClose, onCompleted, onFailed }) {
  return (
    <Modal isOpen={Boolean(checkout)} onClose={onClose} title="Pay for your tickets" size="lg">
      {checkout && <PesapalStep titleId="ticket-pay" checkout={checkout} onCompleted={onCompleted} onFailed={onFailed} onBack={onClose} />}
    </Modal>
  );
}
