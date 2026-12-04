import { AlertTriangle } from "lucide-react";
import { Modal } from "./Modal";
export function ConfirmDialog({ title, message, onCancel, onConfirm, confirmLabel="Delete" }: {title:string;message:string;onCancel:()=>void;onConfirm:()=>void;confirmLabel?:string}) {
 return <Modal title={title} subtitle="Please review this action before continuing." icon={<AlertTriangle size={21}/>} onClose={onCancel} onSubmit={onConfirm} submitLabel={confirmLabel}>
  <div className="notice notice-warning">{message}</div>
 </Modal>;
}
