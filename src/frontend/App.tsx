import { useState } from "react";
import { Icon } from "./components/Icon";
import { Books } from "./pages/Books";
import { Loans } from "./pages/Loans";
import { Users } from "./pages/Users";

const tabs = [
  { name: "Usuarios", icon: "users" },
  { name: "Libros", icon: "books" },
  { name: "Préstamos", icon: "loans" },
] as const;

export function App() {
  const [tab, setTab] = useState<(typeof tabs)[number]["name"]>("Usuarios");

  return (
    <>
      <header className="sticky top-0 z-10 bg-neutral text-neutral-content shadow-paper">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-field bg-base-200 text-base-content">
              <Icon name="books" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold leading-tight">Sistema de Biblioteca</h1>
              <p className="text-sm font-semibold opacity-70">Bibliotecario</p>
            </div>
          </div>
          <nav role="tablist" className="flex flex-wrap gap-1">
            {tabs.map(({ name, icon }) => (
              <button key={name} role="tab" aria-selected={name === tab} className="tab-button" onClick={() => setTab(name)}>
                <Icon name={icon} />
                {name}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8">
        {tab === "Usuarios" && <Users />}
        {tab === "Libros" && <Books />}
        {tab === "Préstamos" && <Loans />}
      </main>
    </>
  );
}
