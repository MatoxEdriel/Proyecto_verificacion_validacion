import { CrudPage, type Field } from "../components/CrudPage";
import { Icon } from "../components/Icon";
import { Identity } from "../components/ui";

const fields: Field[] = [
  { name: "isbn", label: "ISBN" },
  { name: "title", label: "Título" },
  { name: "author", label: "Autor" },
  { name: "publisher", label: "Editorial" },
  { name: "year", label: "Año", type: "number" },
  { name: "totalCopies", label: "Cantidad total", type: "number" },
];

const stock = (book: any) => (
  <span className={`badge badge-soft font-bold whitespace-nowrap ${book.availableCopies > 0 ? "badge-success" : "badge-error"}`}>
    {book.availableCopies} / {book.totalCopies}
  </span>
);

const columns = [
  { label: "Libro", render: (book: any) => <Identity badge={<Icon name="books" />} title={book.title} subtitle={book.author} /> },
  { label: "ISBN", render: (book: any) => book.isbn },
  { label: "Editorial", render: (book: any) => book.publisher },
  { label: "Año", render: (book: any) => book.year },
  { label: "Disponibles / Total", render: stock },
];

const summary = (book: any) => ({
  title: book.title,
  subtitle: book.author,
  badge: <Icon name="books" />,
  items: [
    ...fields.slice(0, 5).map(({ name, label }): [string, string] => [label, book[name]]),
    ["Disponibles / Total", stock(book)] as [string, ReturnType<typeof stock>],
  ],
});

export function Books() {
  return <CrudPage path="/books" singular="libro" plural="libros" icon="books" fields={fields} columns={columns} summary={summary} />;
}
