import type { CSSProperties } from "react";
import add from "../assets/icons/add.svg";
import close from "../assets/icons/close.svg";
import books from "../assets/icons/books.svg";
import remove from "../assets/icons/delete.svg";
import edit from "../assets/icons/edit.svg";
import loans from "../assets/icons/loans.svg";
import giveBack from "../assets/icons/return.svg";
import save from "../assets/icons/save.svg";
import users from "../assets/icons/users.svg";
import view from "../assets/icons/view.svg";

const icons = { add, books, close, delete: remove, edit, loans, return: giveBack, save, users, view };

export type IconName = keyof typeof icons;

export function Icon({ name }: { name: IconName }) {
  return <span className="icon" style={{ "--icon": `url("${icons[name]}")` } as CSSProperties} aria-hidden="true" />;
}
