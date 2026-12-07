import { defineComponent, SINCE } from "../../meta.ts";

const rows = [
  ["Invoice 1042", "Paid", "12 Feb 2026", "$1,200.00", true],
  ["Invoice 1043", "Pending", "18 Feb 2026", "$860.50", false],
  ["Invoice 1044", "Overdue", "2 Mar 2026", "$2,310.00", false],
] as const;

const badge = {
  Paid: "nb-badge--success",
  Pending: "nb-badge--warning",
  Overdue: "nb-badge--danger",
} as const;

const body = rows
  .map(
    ([name, status, date, amount, checked]) => `      <tr>
        <td class="nb-data-table__select"><label class="nb-check"><input type="checkbox" aria-label="Select ${name}"${checked ? " checked" : ""}></label></td>
        <th scope="row" data-label="Invoice">${name}</th>
        <td data-label="Status"><span class="nb-badge ${badge[status]}">${status}</span></td>
        <td data-label="Due">${date}</td>
        <td class="nb-table__num" data-label="Amount">${amount}</td>
      </tr>`,
  )
  .join("\n");

export default defineComponent({
  name: "data-table",
  title: "Data table",
  description:
    "A framed table with a toolbar, sortable column headers, row selection, a sticky header and a footer for pagination. In a narrow frame, --stack turns rows into labelled cards.",
  className: "nb-data-table",
  category: "data",
  anatomy: [
    { part: "root", className: "nb-data-table", element: "section", required: true },
    {
      part: "toolbar",
      className: "nb-data-table__toolbar",
      element: "div",
      required: false,
      requiredParent: "nb-data-table",
    },
    { part: "title", className: "nb-data-table__title", element: "h2", required: false },
    { part: "actions", className: "nb-data-table__actions", element: "div", required: false },
    {
      part: "scroll",
      className: "nb-data-table__scroll",
      element: "div",
      required: true,
      requiredParent: "nb-data-table",
    },
    { part: "sort", className: "nb-data-table__sort", element: "button", required: false },
    { part: "select", className: "nb-data-table__select", element: "td", required: false },
    {
      part: "footer",
      className: "nb-data-table__footer",
      element: "div",
      required: false,
      requiredParent: "nb-data-table",
    },
  ],
  modifiers: [
    {
      name: "sticky",
      className: "nb-data-table--sticky",
      description: "Header row stays visible; body scrolls (height: --nb-data-table-height)",
    },
    {
      name: "stack",
      className: "nb-data-table--stack",
      description: "Rows become labelled cards in a narrow frame (cells need data-label)",
    },
  ],
  sizes: [],
  states: ["aria-sort", "checked"],
  html: { element: "section" },
  a11y: {
    requirements: [
      "Put aria-sort on the sorted <th> (ascending or descending) and a <button> inside each sortable header",
      "Give each row checkbox an aria-label naming the row; the header checkbox selects all",
      "Name the region with aria-labelledby pointing at the toolbar title",
      'Use a <th scope="row"> for the cell that names each row',
      "--stack changes table display in narrow frames; test it with your screen readers and keep data-label on every cell",
    ],
    keyboard: ["Tab reaches sort buttons and row checkboxes", "Enter or Space sorts or selects"],
  },
  tokens: ["--nb-color-surface-raised", "--nb-color-accent-subtle", "--nb-data-table-height"],
  examples: [
    {
      title: "Invoices",
      html: `<section class="nb-data-table nb-data-table--stack" aria-labelledby="dt-title">
  <div class="nb-data-table__toolbar">
    <h2 class="nb-data-table__title" id="dt-title">Invoices</h2>
    <div class="nb-data-table__actions">
      <button type="button" class="nb-btn nb-btn--sm">Export</button>
      <button type="button" class="nb-btn nb-btn--primary nb-btn--sm">New invoice</button>
    </div>
  </div>
  <div class="nb-data-table__scroll">
    <table class="nb-table">
      <thead>
        <tr>
          <th class="nb-data-table__select" scope="col"><label class="nb-check"><input type="checkbox" aria-label="Select all invoices"></label></th>
          <th scope="col" aria-sort="ascending"><button type="button" class="nb-data-table__sort">Invoice</button></th>
          <th scope="col">Status</th>
          <th scope="col"><button type="button" class="nb-data-table__sort">Due</button></th>
          <th scope="col" class="nb-table__num"><button type="button" class="nb-data-table__sort">Amount</button></th>
        </tr>
      </thead>
      <tbody>
${body}
      </tbody>
    </table>
  </div>
  <div class="nb-data-table__footer">
    <p>1 of 3 selected</p>
    <p>Showing 1–3 of 3</p>
  </div>
</section>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
