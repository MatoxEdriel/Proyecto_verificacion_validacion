import type { ReactNode } from "react";
import { Animation, type AnimationName } from "./Animation";
import { Icon, type IconName } from "./Icon";

export function ErrorMessage({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="toast toast-center z-20">
      <div role="alert" className="alert alert-error font-bold shadow-paper">
        {message}
      </div>
    </div>
  );
}

type SheetProps = { title: ReactNode; icon: AnimationName; count: number; action: ReactNode; children: ReactNode };

export function Sheet({ title, icon, count, action, children }: SheetProps) {
  return (
    <section className="sheet">
      <h2 className="sheet-title">
        <span className="sheet-icon">
          <Animation name={icon} />
        </span>
        {title}
        <span className="badge badge-outline font-bold">{count}</span>
        <span className="ml-auto">{action}</span>
      </h2>
      {children}
    </section>
  );
}

export function ActionButton({ icon, label, danger, onClick }: { icon: IconName; label: string; danger?: boolean; onClick: () => void }) {
  return (
    <div className="tooltip" data-tip={label}>
      <button
        type="button"
        aria-label={label}
        className={`btn btn-circle btn-sm btn-outline border-base-300 ${danger ? "btn-error" : ""}`}
        onClick={onClick}
      >
        <Icon name={icon} />
      </button>
    </div>
  );
}

export function FormButtons({ submitLabel, onCancel }: { submitLabel: string; onCancel?: () => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="submit" className="btn btn-primary px-6">
        <Icon name="save" />
        {submitLabel}
      </button>
      {onCancel && (
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          <Icon name="close" />
          Cancelar
        </button>
      )}
    </div>
  );
}

export function NewButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="btn btn-primary text-sm" onClick={onClick}>
      <Icon name="add" />
      {label}
    </button>
  );
}

export function Identity({ badge, title, subtitle }: { badge: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="avatar-badge size-10 text-sm">{badge}</span>
      <div>
        <p className="font-bold leading-tight">{title}</p>
        {subtitle && <p className="text-xs font-semibold text-secondary">{subtitle}</p>}
      </div>
    </div>
  );
}

export function DataTable({ headers, empty, children }: { headers: string[]; empty: boolean; children: ReactNode }) {
  return (
    <>
      <div className="overflow-x-auto pb-1">
        <table className="table">
          <thead>
            <tr className="text-xs uppercase tracking-wide">
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
              <th className="text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
      {empty && (
        <div className="flex flex-col items-center gap-2 py-8 text-secondary">
          <Icon name="books" />
          <p className="font-semibold">Todavía no hay registros.</p>
        </div>
      )}
    </>
  );
}
