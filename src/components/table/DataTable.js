import { useMemo, useState, useCallback } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";

/* ------------------------------------------------------------------ */
/* TABLE CHECKBOX                                                     */
/* ------------------------------------------------------------------ */

function TableCheckbox({
  checked,
  indeterminate,
  onChange,
  ...props
}) {
  return (
    <input
      type="checkbox"
      checked={checked}
      ref={(el) => {
        if (el) {
          el.indeterminate =
            !!indeterminate && !checked;
        }
      }}
      onChange={onChange}
      className="
        h-4
        w-4
        rounded
        border-gray-300
        text-indigo-600
        focus:ring-indigo-500
      "
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ */
/* TABLE SKELETON                                                     */
/* ------------------------------------------------------------------ */

function TableSkeleton({
  className = "",
}) {
  return (
    <div
      className={`
        animate-pulse
        rounded
        bg-gray-200
        ${className}
      `}
    />
  );
}

/* ------------------------------------------------------------------ */
/* EMPTY STATE                                                        */
/* ------------------------------------------------------------------ */

function TableEmptyState({
  message,
}) {
  return (
    <div
      className="
        flex
        flex-col
        items-center
        justify-center
        gap-1
        text-center
      "
    >
      <p className="text-sm font-medium text-gray-500">
        {message}
      </p>

      <p className="text-xs text-gray-400">
        Try adjusting your search or filters.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DATA TABLE                                                         */
/* ------------------------------------------------------------------ */

export default function DataTable({
  columns,
  data = [],
  rowKey = "id",

  loading = false,
  error = null,

  emptyMessage = "No records found",

  selectable = false,
  selectedRows = [],
  onSelectRows,

  sortBy,
  sortDirection = "asc",
  onSortChange,

  onRowClick,

  stickyHeader = true,
  hideHeader = false,

  className = "",

  /* ADD */

  onAdd,
  addLabel = "Add new",

  /* EDIT */

  onEditRow,

  /* DELETE */

  onDeleteRow,

  /* BULK DELETE */

  onDeleteSelected,
  deleteSelectedLabel = "Delete selected",
}) {
  const [
    hoveredRow,
    setHoveredRow,
  ] = useState(null);

  /* ================================================================ */
  /* SELECT ALL                                                       */
  /* ================================================================ */

  const allSelected =
    data.length > 0 &&
    selectedRows.length === data.length;

  const someSelected =
    selectedRows.length > 0 &&
    !allSelected;

  /* ================================================================ */
  /* TOGGLE ALL                                                       */
  /* ================================================================ */

  const toggleAll = useCallback(() => {
    if (!onSelectRows) {
      return;
    }

    onSelectRows(
      allSelected
        ? []
        : data.map(
            (row) => row[rowKey]
          )
    );
  }, [
    allSelected,
    data,
    onSelectRows,
    rowKey,
  ]);

  /* ================================================================ */
  /* TOGGLE SINGLE ROW                                                */
  /* ================================================================ */

  const toggleRow = useCallback(
    (id) => {
      if (!onSelectRows) {
        return;
      }

      onSelectRows(
        selectedRows.includes(id)
          ? selectedRows.filter(
              (rowId) =>
                rowId !== id
            )
          : [
              ...selectedRows,
              id,
            ]
      );
    },
    [
      onSelectRows,
      selectedRows,
    ]
  );

  /* ================================================================ */
  /* SORT                                                             */
  /* ================================================================ */

  const handleSort = (column) => {
    if (
      !column.sortable ||
      !onSortChange
    ) {
      return;
    }

    const nextDirection =
      sortBy === column.key &&
      sortDirection === "asc"
        ? "desc"
        : "asc";

    onSortChange(
      column.key,
      nextDirection
    );
  };

  /* ================================================================ */
  /* ACTION COLUMN                                                    */
  /* ================================================================ */

  /*
   * If AllUsers or another page gives:
   *
   * onEditRow={handleEditUser}
   *
   * DataTable automatically adds the
   * Action column.
   *
   * No need to manually create an Action
   * column inside every page.
   */

  const effectiveColumns =
    useMemo(() => {
      if (
        !onEditRow &&
        !onDeleteRow
      ) {
        return columns;
      }

      return [
        ...columns,

        {
          key: "__actions",

          /*
           * IMPORTANT:
           * This displays ACTION in
           * the table heading.
           */

          label: "Action",

          width:
            onEditRow &&
            onDeleteRow
              ? "84px"
              : "70px",

          align: "center",

          render: (row) => (
            <div
              className="
                flex
                items-center
                justify-center
                gap-1
              "
            >
              {/* EDIT BUTTON */}

              {onEditRow && (
                <button data-manage
                  type="button"
                  onClick={(event) => {
                    /*
                     * Prevent row click
                     * from opening another modal.
                     */

                    event.stopPropagation();

                    onEditRow(row);
                  }}
                  className="
                    flex
                    h-8
                    w-8
                    items-center
                    justify-center
                    rounded-md
                    text-gray-400
                    transition
                    hover:bg-indigo-50
                    hover:text-indigo-600
                  "
                  aria-label="Edit row"
                  title="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}

              {/* DELETE BUTTON */}

              {onDeleteRow && (
                <button data-manage
                  type="button"
                  onClick={(event) => {
                    /*
                     * Prevent parent row click.
                     */

                    event.stopPropagation();

                    onDeleteRow(row);
                  }}
                  className="
                    flex
                    h-8
                    w-8
                    items-center
                    justify-center
                    rounded-md
                    text-gray-400
                    transition
                    hover:bg-red-50
                    hover:text-red-500
                  "
                  aria-label="Delete row"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ),
        },
      ];
    }, [
      columns,
      onEditRow,
      onDeleteRow,
    ]);

  /* ================================================================ */
  /* TABLE GRID                                                       */
  /* ================================================================ */

  const gridTemplate =
    useMemo(() => {
      const selectColumn =
        selectable
          ? "40px "
          : "";

      return (
        selectColumn +
        effectiveColumns
          .map(
            (column) =>
              column.width ||
              "1fr"
          )
          .join(" ")
      );
    }, [
      effectiveColumns,
      selectable,
    ]);

  /* ================================================================ */
  /* BULK BAR                                                         */
  /* ================================================================ */

  const showBulkBar =
    selectable &&
    onDeleteSelected &&
    selectedRows.length > 0;

  /* ================================================================ */
  /* ERROR                                                            */
  /* ================================================================ */

  if (error) {
    return (
      <div
        className="
          rounded-xl
          border
          border-red-200
          bg-red-50
          p-6
          text-sm
          text-red-600
        "
      >
        Failed to load data:{" "}
        {error.message ||
          "Something went wrong."}
      </div>
    );
  }

  /* ================================================================ */
  /* UI                                                               */
  /* ================================================================ */

  return (
    <div className={className}>

      {/* ============================================================ */}
      {/* TOOLBAR                                                      */}
      {/* ============================================================ */}

      {(showBulkBar || onAdd) && (
        <div
          className="
            mb-3
            flex
            items-center
            justify-between
            gap-3
          "
        >
          {/* BULK DELETE */}

          {showBulkBar ? (
            <div
              className="
                flex
                items-center
                gap-3
                rounded-lg
                bg-red-50
                px-3
                py-2
                text-sm
                text-red-600
              "
            >
              <span className="font-medium">
                {selectedRows.length}{" "}
                selected
              </span>

              <button data-manage
                type="button"
                onClick={() =>
                  onDeleteSelected(
                    selectedRows
                  )
                }
                className="
                  flex
                  items-center
                  gap-1.5
                  rounded-md
                  bg-red-500
                  px-3
                  py-1.5
                  text-xs
                  font-medium
                  text-white
                  transition
                  hover:bg-red-600
                "
              >
                <Trash2 className="h-3.5 w-3.5" />

                {deleteSelectedLabel}
              </button>
            </div>
          ) : (
            <div />
          )}

          {/* ADD BUTTON */}

          {onAdd && (
            <button
              type="button"
              onClick={onAdd}
              className="
                flex
                items-center
                gap-1.5
                rounded-lg
                bg-indigo-600
                px-3.5
                py-2
                text-sm
                font-medium
                text-white
                transition
                hover:bg-indigo-700
              "
            >
              <Plus className="h-4 w-4" />

              {addLabel}
            </button>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* TABLE CONTAINER                                              */}
      {/* ============================================================ */}

      <div
        className="
          overflow-x-auto
          rounded-xl
          border
          border-gray-200
          bg-white
        "
      >
        <div
          className="min-w-full"
          style={{
            display: "grid",
            gridTemplateColumns:
              gridTemplate,
          }}
        >

          {/* ======================================================== */}
          {/* HEADER                                                   */}
          {/* ======================================================== */}

          {!hideHeader && (
            <div
              className={`
                contents
                text-xs
                font-medium
                uppercase
                tracking-wide
                text-gray-500

                ${
                  stickyHeader
                    ? "sticky top-0 z-10"
                    : ""
                }
              `}
            >

              {/* SELECT ALL */}

              {selectable && (
                <div
                  className="
                    flex
                    items-center
                    justify-center
                    border-b
                    border-gray-200
                    bg-gray-50
                    px-3
                    py-3
                  "
                >
                  <TableCheckbox
                    checked={
                      allSelected
                    }
                    indeterminate={
                      someSelected
                    }
                    onChange={
                      toggleAll
                    }
                    aria-label="Select all rows"
                  />
                </div>
              )}

              {/* HEADERS */}

              {effectiveColumns.map(
                (column) => (
                  <button
                    key={
                      column.key
                    }
                    type="button"
                    onClick={() =>
                      handleSort(
                        column
                      )
                    }
                    className={`
                      flex
                      items-center
                      gap-1
                      border-b
                      border-gray-200
                      bg-gray-50
                      px-4
                      py-3

                      ${
                        column.align ===
                        "right"
                          ? "justify-end text-right"
                          : column.align ===
                            "center"
                          ? "justify-center text-center"
                          : "text-left"
                      }

                      ${
                        column.sortable
                          ? "cursor-pointer select-none hover:text-gray-700"
                          : "cursor-default"
                      }
                    `}
                  >
                    {column.label}

                    {column.sortable && (
                      <span className="text-[10px] text-gray-400">
                        {sortBy ===
                        column.key
                          ? sortDirection ===
                            "asc"
                            ? "▲"
                            : "▼"
                          : "↕"}
                      </span>
                    )}
                  </button>
                )
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* LOADING                                                  */}
          {/* ======================================================== */}

          {loading ? (
            Array.from({
              length: 6,
            }).map(
              (
                _,
                rowIndex
              ) => (
                <div
                  className="contents"
                  key={`skeleton-${rowIndex}`}
                >
                  {selectable && (
                    <div
                      className="
                        border-b
                        border-gray-100
                        px-3
                        py-4
                      "
                    >
                      <TableSkeleton className="h-4 w-4" />
                    </div>
                  )}

                  {effectiveColumns.map(
                    (
                      column
                    ) => (
                      <div
                        key={
                          column.key
                        }
                        className="
                          border-b
                          border-gray-100
                          px-4
                          py-4
                        "
                      >
                        <TableSkeleton className="h-4 w-full max-w-[140px]" />
                      </div>
                    )
                  )}
                </div>
              )
            )
          ) : data.length === 0 ? (

            /* ====================================================== */
            /* EMPTY                                                  */
            /* ====================================================== */

            <div
              style={{
                gridColumn:
                  "1 / -1",
              }}
              className="py-12"
            >
              <TableEmptyState
                message={
                  emptyMessage
                }
              />
            </div>
          ) : (

            /* ====================================================== */
            /* TABLE BODY                                             */
            /* ====================================================== */

            data.map(
              (
                row,
                rowIndex
              ) => {
                const id =
                  row[rowKey];

                const isSelected =
                  selectedRows.includes(
                    id
                  );

                return (
                  <div
                    key={
                      id ??
                      rowIndex
                    }
                    className={`
                      contents

                      ${
                        onRowClick
                          ? "cursor-pointer"
                          : ""
                      }
                    `}
                    onMouseEnter={() =>
                      setHoveredRow(
                        id
                      )
                    }
                    onMouseLeave={() =>
                      setHoveredRow(
                        null
                      )
                    }
                    onClick={() =>
                      onRowClick?.(
                        row
                      )
                    }
                  >

                    {/* CHECKBOX */}

                    {selectable && (
                      <div
                        className={`
                          flex
                          items-center
                          justify-center
                          border-b
                          border-gray-100
                          px-3
                          py-3

                          ${
                            isSelected
                              ? "bg-indigo-50"
                              : hoveredRow ===
                                id
                              ? "bg-gray-50"
                              : ""
                          }
                        `}
                        onClick={(
                          event
                        ) =>
                          event.stopPropagation()
                        }
                      >
                        <TableCheckbox
                          checked={
                            isSelected
                          }
                          onChange={() =>
                            toggleRow(
                              id
                            )
                          }
                        />
                      </div>
                    )}

                    {/* TABLE CELLS */}

                    {effectiveColumns.map(
                      (
                        column
                      ) => (
                        <div
                          key={
                            column.key
                          }
                          className={`
                            border-b
                            border-gray-100
                            px-4
                            py-3
                            text-sm
                            text-gray-700

                            ${
                              column.align ===
                              "right"
                                ? "text-right"
                                : column.align ===
                                  "center"
                                ? "text-center"
                                : ""
                            }

                            ${
                              isSelected
                                ? "bg-indigo-50"
                                : hoveredRow ===
                                  id
                                ? "bg-gray-50"
                                : ""
                            }
                          `}
                        >
                          {column.render
                            ? column.render(
                                row,
                                rowIndex
                              )
                            : row[
                                column
                                  .key
                              ]}
                        </div>
                      )
                    )}
                  </div>
                );
              }
            )
          )}
        </div>
      </div>
    </div>
  );
}