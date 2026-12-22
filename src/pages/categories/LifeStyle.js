import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  X,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";
import TableSearch from "../../components/table/TableSearch";
import TablePagination from "../../components/table/TablePagination";

import {
  lifestyleFetchRequest,
  lifestyleDeleteRequest,
  lifestyleDeleteReset,
} from "../../Features/LifeStyle/LifestyleAction";

import LifestyleAddfrom from "./LifestyleAddfrom";
import LifestyleEdit from "./LifestyleEdit";

const LifeStyle = () => {
  const dispatch = useDispatch();

  /* =========================================================
     REDUX DATA
  ========================================================= */

  const lifestyleState = useSelector(
    (state) => state.lifestyle || {}
  );

  const {
    lifestyles = {},
    loading = false,
    error = null,
    deleteLoading = false,
    deleteSuccess = false,
    deleteError = null,
    deleteMessage = null,
  } = lifestyleState;

  /* =========================================================
     NORMALIZE API DATA
  ========================================================= */

  const lifestyleItems = useMemo(() => {
    if (Array.isArray(lifestyles)) {
      return lifestyles;
    }

    if (
      Array.isArray(
        lifestyles?.items
      )
    ) {
      return lifestyles.items;
    }

    return [];
  }, [lifestyles]);

  const lifestyleMeta =
    lifestyles?.meta || {};

  console.log(
    "Lifestyle State:",
    lifestyleState
  );

  console.log(
    "Lifestyle Items:",
    lifestyleItems
  );

  console.log(
    "Lifestyle Meta:",
    lifestyleMeta
  );

  /* =========================================================
     FETCH
  ========================================================= */

  useEffect(() => {
    dispatch(
      lifestyleFetchRequest()
    );
  }, [dispatch]);

  /* =========================================================
     ADD MODAL
  ========================================================= */

  const [
    openAddForm,
    setOpenAddForm,
  ] = useState(false);

  /* =========================================================
     EDIT MODAL
  ========================================================= */

  const [
    openEditForm,
    setOpenEditForm,
  ] = useState(false);

  const [
    selectedLifestyle,
    setSelectedLifestyle,
  ] = useState(null);

  /* =========================================================
     SEARCH
  ========================================================= */

  const [
    search,
    setSearch,
  ] = useState("");

  /* =========================================================
     PAGINATION
  ========================================================= */

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    pageSize,
    setPageSize,
  ] = useState(10);

  /* =========================================================
     SELECTION
  ========================================================= */

  const [
    selectedRows,
    setSelectedRows,
  ] = useState([]);

  /* =========================================================
     SORTING
  ========================================================= */

  const [
    sortBy,
    setSortBy,
  ] = useState("id");

  const [
    sortDirection,
    setSortDirection,
  ] = useState("asc");

  /* =========================================================
     DELETE SUCCESS
  ========================================================= */

  useEffect(() => {
    if (!deleteSuccess) {
      return;
    }

    alert(
      deleteMessage ||
        "Lifestyle deleted successfully"
    );

    dispatch(
      lifestyleFetchRequest()
    );

    setSelectedRows([]);

    dispatch(
      lifestyleDeleteReset()
    );
  }, [
    deleteSuccess,
    deleteMessage,
    dispatch,
  ]);

  /* =========================================================
     DELETE ERROR
  ========================================================= */

  useEffect(() => {
    if (!deleteError) {
      return;
    }

    console.log(
      "DELETE ERROR:",
      deleteError
    );
  }, [deleteError]);

  /* =========================================================
     TABLE COLUMNS
  ========================================================= */

  const columns = useMemo(
    () => [
      {
        key: "id",
        label: "ID",
        width: "70px",
        sortable: true,
      },

      {
        key: "name",
        label: "Lifestyle",
        width: "1fr",
        sortable: true,

        render: (row) => (
          <div>
            <p className="font-medium text-gray-800">
              {row?.name || "-"}
            </p>
          </div>
        ),
      },

      {
        key: "category",
        label: "Category",
        width: "1.2fr",
        sortable: false,

        render: (row) => (
          <div>
            <p className="font-medium text-gray-800">
              {row?.category?.name ||
                "-"}
            </p>

            <p className="mt-0.5 text-xs text-gray-400">
              {row?.category
                ?.displayCode || ""}
            </p>
          </div>
        ),
      },

      {
        key: "publicId",
        label: "Public ID",
        width: "1.6fr",
        sortable: true,

        render: (row) => (
          <span className="break-all text-sm text-gray-600">
            {row?.publicId || "-"}
          </span>
        ),
      },

      {
        key: "sortOrder",
        label: "Sort Order",
        width: "110px",
        sortable: true,

        render: (row) => (
          <span className="text-sm text-gray-700">
            {row?.sortOrder ?? "-"}
          </span>
        ),
      },

      {
        key: "status",
        label: "Status",
        width: "120px",
        sortable: true,

        render: (row) => (
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
              String(
                row?.status || ""
              ).toLowerCase() ===
              "active"
                ? "bg-green-50 text-green-600"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {row?.status || "-"}
          </span>
        ),
      },

      {
        key: "createdAt",
        label: "Created At",
        width: "180px",
        sortable: true,

        render: (row) => (
          <span className="text-sm text-gray-600">
            {row?.createdAt
              ? new Date(
                  row.createdAt
                ).toLocaleString()
              : "-"}
          </span>
        ),
      },
    ],
    []
  );

  /* =========================================================
     SEARCH PRIORITY DATA

     IMPORTANT:
     - DOES NOT REMOVE TABLE DATA
     - MATCHED ROWS MOVE TO TOP
     - OTHER ROWS STAY BELOW
  ========================================================= */

  const filteredData = useMemo(() => {
    const keyword = search
      .trim()
      .toLowerCase();

    /*
      Search empty:
      return original API data.
    */
    if (!keyword) {
      return lifestyleItems;
    }

    /*
      Calculate search priority.

      Smaller score means
      row appears higher.
    */
    const getMatchScore = (
      item
    ) => {
      const id = String(
        item?.id ?? ""
      )
        .trim()
        .toLowerCase();

      const lifestyle =
        String(
          item?.name ?? ""
        )
          .trim()
          .toLowerCase();

      const category =
        String(
          item?.category
            ?.name ?? ""
        )
          .trim()
          .toLowerCase();

      const status =
        String(
          item?.status ?? ""
        )
          .trim()
          .toLowerCase();

      /*
        ---------------------------------
        EXACT MATCH
        ---------------------------------
      */

      // ID exact match
      if (id === keyword) {
        return 1;
      }

      // Lifestyle exact match
      if (
        lifestyle === keyword
      ) {
        return 2;
      }

      // Category exact match
      if (
        category === keyword
      ) {
        return 3;
      }

      // Status exact match
      if (
        status === keyword
      ) {
        return 4;
      }

      /*
        ---------------------------------
        STARTS WITH
        ---------------------------------
      */

      if (
        id.startsWith(
          keyword
        )
      ) {
        return 5;
      }

      if (
        lifestyle.startsWith(
          keyword
        )
      ) {
        return 6;
      }

      if (
        category.startsWith(
          keyword
        )
      ) {
        return 7;
      }

      if (
        status.startsWith(
          keyword
        )
      ) {
        return 8;
      }

      /*
        ---------------------------------
        CONTAINS
        ---------------------------------
      */

      if (
        id.includes(
          keyword
        )
      ) {
        return 9;
      }

      if (
        lifestyle.includes(
          keyword
        )
      ) {
        return 10;
      }

      if (
        category.includes(
          keyword
        )
      ) {
        return 11;
      }

      if (
        status.includes(
          keyword
        )
      ) {
        return 12;
      }

      /*
        No match.

        Keep the row,
        but place it below matches.
      */
      return 100;
    };

    /*
      Important:
      Copy array first.

      Never directly sort
      Redux/API state.
    */
    return [
      ...lifestyleItems,
    ].sort((a, b) => {
      const aScore =
        getMatchScore(a);

      const bScore =
        getMatchScore(b);

      /*
        Matching rows first.
      */
      if (
        aScore !== bScore
      ) {
        return (
          aScore - bScore
        );
      }

      /*
        If both rows have same
        search score, preserve
        original API order.
      */
      return 0;
    });
  }, [
    search,
    lifestyleItems,
  ]);

  /* =========================================================
     SORT DATA

     IMPORTANT:

     SEARCH EMPTY:
     Normal table sorting works.

     SEARCH ACTIVE:
     Search priority is preserved so
     matching rows remain at top.
  ========================================================= */

  const sortedData = useMemo(() => {
    /*
      Search is active.

      filteredData already has
      searched rows at top.

      Do not sort it again,
      otherwise ID sorting would
      destroy search priority.
    */
    if (
      search.trim() !== ""
    ) {
      return filteredData;
    }

    /*
      Search is empty.

      Keep your normal
      table sorting functionality.
    */
    return [
      ...filteredData,
    ].sort((a, b) => {
      let first;
      let second;

      /*
        Support category sorting
        safely if required later.
      */
      if (
        sortBy === "category"
      ) {
        first =
          a?.category?.name;

        second =
          b?.category?.name;
      } else {
        first =
          a?.[sortBy];

        second =
          b?.[sortBy];
      }

      /*
        Numeric sorting
      */
      if (
        typeof first ===
          "number" &&
        typeof second ===
          "number"
      ) {
        return sortDirection ===
          "asc"
          ? first - second
          : second - first;
      }

      /*
        String sorting
      */
      const firstValue =
        String(
          first ?? ""
        ).toLowerCase();

      const secondValue =
        String(
          second ?? ""
        ).toLowerCase();

      if (
        firstValue <
        secondValue
      ) {
        return sortDirection ===
          "asc"
          ? -1
          : 1;
      }

      if (
        firstValue >
        secondValue
      ) {
        return sortDirection ===
          "asc"
          ? 1
          : -1;
      }

      return 0;
    });
  }, [
    filteredData,
    sortBy,
    sortDirection,
    search,
  ]);

  /* =========================================================
     PAGINATED DATA
  ========================================================= */

  const paginatedData = useMemo(() => {
    const start =
      (page - 1) *
      pageSize;

    const end =
      start + pageSize;

    return sortedData.slice(
      start,
      end
    );
  }, [
    sortedData,
    page,
    pageSize,
  ]);

  /* =========================================================
     SEARCH CHANGE
  ========================================================= */

  const handleSearchChange = (
    value
  ) => {
    setSearch(value);

    /*
      Always return to first page.

      This guarantees that
      matching searched rows
      are immediately visible.
    */
    setPage(1);

    setSelectedRows([]);
  };

  /* =========================================================
     PAGE SIZE CHANGE
  ========================================================= */

  const handlePageSizeChange = (
    size
  ) => {
    setPageSize(size);

    setPage(1);

    setSelectedRows([]);
  };

  /* =========================================================
     SORT CHANGE
  ========================================================= */

  const handleSortChange = (
    key,
    direction
  ) => {
    setSortBy(key);

    setSortDirection(
      direction
    );

    setPage(1);
  };

  /* =========================================================
     ADD
  ========================================================= */

  const handleAddLifestyle =
    () => {
      setOpenAddForm(
        true
      );
    };

  const handleCloseAddForm =
    () => {
      setOpenAddForm(
        false
      );
    };

  /* =========================================================
     EDIT
  ========================================================= */

  const handleEditLifestyle = (
    row
  ) => {
    console.log(
      "================================="
    );

    console.log(
      "EDIT LIFESTYLE SELECTED"
    );

    console.log(
      "FULL ROW:",
      row
    );

    console.log(
      "PUBLIC ID:",
      row?.publicId
    );

    console.log(
      "================================="
    );

    if (
      !row?.publicId
    ) {
      alert(
        "Lifestyle Public ID is missing."
      );

      return;
    }

    setSelectedLifestyle(
      row
    );

    setOpenEditForm(
      true
    );
  };

  const handleCloseEditForm =
    () => {
      setOpenEditForm(
        false
      );

      setSelectedLifestyle(
        null
      );
    };

  /* =========================================================
     DELETE
  ========================================================= */

  const handleDeleteLifestyle = (
    row
  ) => {
    console.log(
      "================================="
    );

    console.log(
      "DELETE LIFESTYLE SELECTED"
    );

    console.log(
      "FULL ROW:",
      row
    );

    console.log(
      "PUBLIC ID:",
      row?.publicId
    );

    console.log(
      "================================="
    );

    if (
      !row?.publicId
    ) {
      alert(
        "Lifestyle Public ID is missing."
      );

      return;
    }

    /*
      Send selected row publicId
      to Redux Saga.
    */
    dispatch(
      lifestyleDeleteRequest(
        row.publicId
      )
    );
  };

  /* =========================================================
     BULK DELETE

     Existing functionality unchanged.
  ========================================================= */

  const handleDeleteSelected = (
    ids
  ) => {
    console.log(
      "Delete selected lifestyles:",
      ids
    );
  };

  /* =========================================================
     ROW CLICK
  ========================================================= */

  const handleRowClick = (
    row
  ) => {
    console.log(
      "Lifestyle details:",
      row
    );
  };

  return (
    <>
      <div className="min-h-full bg-gray-50 p-4 sm:p-5 lg:p-6">
        <div className="mx-auto w-full">

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <div className="mb-5">
            <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
              Lifestyle
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage lifestyle categories and preferences.
            </p>
          </div>

          {/* =================================================
              MAIN CARD
          ================================================= */}

          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">

            {/* ===============================================
                SEARCH
            =============================================== */}

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div className="w-full sm:max-w-sm">

                <TableSearch
                  value={
                    search
                  }
                  onChange={
                    handleSearchChange
                  }
                  placeholder="Search ID, lifestyle, category or status..."
                  delay={400}
                />

              </div>

              <div className="text-sm text-gray-400">
                {
                  lifestyleItems.length
                }{" "}
                lifestyles
              </div>

            </div>

            {/* ===============================================
                FETCH ERROR
            =============================================== */}

            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">

                {String(
                  error
                )}

              </div>
            )}

            {/* ===============================================
                DELETE ERROR
            =============================================== */}

            {deleteError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">

                {typeof deleteError ===
                "string"
                  ? deleteError
                  : JSON.stringify(
                      deleteError
                    )}

              </div>
            )}

            {/* ===============================================
                DELETE LOADING
            =============================================== */}

            {deleteLoading && (
              <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-600">
                Deleting lifestyle...
              </div>
            )}

            {/* ===============================================
                MAIN LOADING
            =============================================== */}

            {loading ? (
              <div className="flex min-h-[250px] items-center justify-center">

                <p className="text-sm text-gray-500">
                  Loading lifestyles...
                </p>

              </div>
            ) : (
              <>

                {/* ===========================================
                    TABLE
                =========================================== */}

                <DataTable
                  columns={
                    columns
                  }

                  data={
                    paginatedData
                  }

                  rowKey="id"

                  selectable

                  selectedRows={
                    selectedRows
                  }

                  onSelectRows={
                    setSelectedRows
                  }

                  sortBy={
                    sortBy
                  }

                  sortDirection={
                    sortDirection
                  }

                  onSortChange={
                    handleSortChange
                  }

                  onRowClick={
                    handleRowClick
                  }

                  onAdd={
                    handleAddLifestyle
                  }

                  addLabel="Add Lifestyle"

                  onEditRow={
                    handleEditLifestyle
                  }

                  onDeleteRow={
                    handleDeleteLifestyle
                  }

                  onDeleteSelected={
                    handleDeleteSelected
                  }

                  deleteSelectedLabel="Delete selected"

                  emptyMessage="No lifestyles found"
                />

                {/* ===========================================
                    PAGINATION
                =========================================== */}

                <TablePagination
                  page={
                    page
                  }

                  pageSize={
                    pageSize
                  }

                  totalItems={
                    sortedData.length
                  }

                  onPageChange={
                    setPage
                  }

                  onPageSizeChange={
                    handlePageSizeChange
                  }

                  pageSizeOptions={[
                    10,
                    25,
                    50,
                    100,
                  ]}

                  className="mt-2"
                />

              </>
            )}

          </div>
        </div>
      </div>

      {/* =====================================================
          ADD LIFESTYLE MODAL
      ===================================================== */}

      {openAddForm && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">

          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">

            <button
              type="button"
              onClick={
                handleCloseAddForm
              }
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800"
            >
              <X
                size={19}
              />
            </button>

            <LifestyleAddfrom
              onClose={
                handleCloseAddForm
              }
            />

          </div>
        </div>
      )}

      {/* =====================================================
          EDIT LIFESTYLE MODAL
      ===================================================== */}

      {openEditForm &&
        selectedLifestyle && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">

            <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">

              <button
                type="button"
                onClick={
                  handleCloseEditForm
                }
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800"
              >
                <X
                  size={19}
                />
              </button>

              <LifestyleEdit
                lifestyle={
                  selectedLifestyle
                }

                onClose={
                  handleCloseEditForm
                }
              />

            </div>
          </div>
        )}
    </>
  );
};

export default LifeStyle;