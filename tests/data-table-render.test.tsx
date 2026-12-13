import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DataTable } from "../src/components/data-table/DataTable";
import { createDataTableColumnHelper } from "../src/components/data-table/table-features";

test("renders cached rows before the virtualizer measures its viewport", () => {
  const column = createDataTableColumnHelper<{ id: string; name: string }>();
  const markup = renderToStaticMarkup(
    <DataTable
      data={[{ id: "1", name: "Cached row" }]}
      columns={column.columns([column.accessor("name", { header: "Name" })])}
      enableToolbar={false}
      enablePagination={false}
    />,
  );
  expect(markup).toContain("Cached row");
});
