import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import { FormButtons } from "./ui";

type ModalProps = {
  title: string;
  subtitle?: string;
  badge: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ title, subtitle, badge, onClose, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    dialog.current?.querySelector<HTMLElement>("input, select")?.focus();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="modal modal-bottom sm:modal-middle"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="modal-box dialog-box p-0 outline-none">
        <header className="dialog-header">
          <span className="avatar-badge size-14 text-lg">{badge}</span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-extrabold leading-tight break-words">{title}</h2>
            {subtitle && <p className="text-sm font-semibold text-secondary break-words">{subtitle}</p>}
          </div>
          <button type="button" className="btn btn-circle btn-ghost btn-sm self-start" aria-label="Cerrar" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

type FormModalProps = {
  title: string;
  icon: IconName;
  submitLabel: string;
  error: string;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
};

export function FormModal({ title, icon, submitLabel, error, onSubmit, onClose, children }: FormModalProps) {
  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <Modal title={title} badge={<Icon name={icon} />} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">{children}</div>
        {error && (
          <div role="alert" className="alert alert-error mb-4 font-bold">
            {error}
          </div>
        )}
        <div className="dialog-footer">
          <FormButtons submitLabel={submitLabel} onCancel={onClose} />
        </div>
      </form>
    </Modal>
  );
}

type RecordModalProps = {
  title: string;
  subtitle: string;
  badge: ReactNode;
  items: [string, ReactNode][];
  onEdit?: () => void;
  onClose: () => void;
};

export function RecordModal({ title, subtitle, badge, items, onEdit, onClose }: RecordModalProps) {
  return (
    <Modal title={title} subtitle={subtitle} badge={badge} onClose={onClose}>
      <dl className="record">
        {items.map(([label, value]) => (
          <div key={label} className="record-row">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="dialog-footer">
        {onEdit && (
          <button type="button" className="btn btn-primary px-6" onClick={onEdit}>
            <Icon name="edit" />
            Editar
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </Modal>
  );
}

type ConfirmModalProps = {
  title: string;
  subtitle: string;
  message: string;
  error: string;
  onConfirm: () => void;
  onClose: () => void;
};

export function ConfirmModal({ title, subtitle, message, error, onConfirm, onClose }: ConfirmModalProps) {
  return (
    <Modal title={title} subtitle={subtitle} badge={<Icon name="delete" />} onClose={onClose}>
      <p className="px-6 py-5 font-semibold">{message}</p>
      {error && (
        <div role="alert" className="alert alert-error mx-6 mb-4 font-bold">
          {error}
        </div>
      )}
      <div className="dialog-footer">
        <button type="button" className="btn btn-error px-6" onClick={onConfirm}>
          <Icon name="delete" />
          Eliminar
        </button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </Modal>
  );
}
