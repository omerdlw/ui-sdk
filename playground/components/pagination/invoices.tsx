import { Pagination } from "@omerdlw/ui-sdk";
import { useState } from "react";

const PER_PAGE = 3;
const invoices = Array.from({ length: 24 }, (_, at) => ({
  id: `INV-${1048 - at}`,
  total: `$${(240 + ((at * 137) % 900)).toFixed(2)}`,
}));

export default function Invoices() {
  const [page, setPage] = useState(1);
  const shown = invoices.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="grid w-full max-w-md justify-items-center gap-6">
      <ul className="w-full divide-y divide-ui-border">
        {shown.map(({ id, total }) => (
          <li className="flex justify-between py-3" key={id}>
            <span>{id}</span>
            <span className="text-ui-foreground-muted tabular-nums">
              {total}
            </span>
          </li>
        ))}
      </ul>
      <Pagination
        aria-label="Invoices"
        count={invoices.length / PER_PAGE}
        onChange={setPage}
        page={page}
        size="sm"
      />
    </div>
  );
}
