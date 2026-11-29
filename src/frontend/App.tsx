import { useState } from "react";
import { Books } from "./pages/Books";
import { Loans } from "./pages/Loans";
import { Users } from "./pages/Users";

const tabs = ["Usuarios", "Libros", "Préstamos"] as const;

export function App() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Usuarios");

  return (
    <>
      <header>
        <h1>Sistema de Biblioteca — Bibliotecario</h1>
        <nav>
          {tabs.map((name) => (
            <button key={name} className={name === tab ? "active" : ""} onClick={() => setTab(name)}>
              {name}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {tab === "Usuarios" && <Users />}
        {tab === "Libros" && <Books />}
        {tab === "Préstamos" && <Loans />}
      </main>
    </>
  );
}
