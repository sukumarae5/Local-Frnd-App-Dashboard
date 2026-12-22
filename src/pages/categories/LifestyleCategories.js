import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import DataTable from "../../components/table/DataTable";
import TableSearch from "../../components/table/TableSearch";
import TablePagination from "../../components/table/TablePagination";

import {
  lifestyleCategoriesFetchRequest,
  lifestyleCategoriesEditReset,
  lifestyleCategoriesDeleteRequest,
  lifestyleCategoriesDeleteReset,
} from "../../Features/Lifestyle.categories/LifestyleCategoriesAction";

import LifestyleAddCategories from "./LifestyleAddCategories";
import LifestyleEditCategories from "./LifestyleEditCategories";

const LifestyleCategories = () => {
  const dispatch = useDispatch();

  // =========================================================
  // REDUX STATE
  // =========================================================

  const reduxState = useSelector(
    (state) => state.lifestyleCategories
  );

  const {
    // FETCH
    lifestyleCategories = [],
    loading = false,
    error = null,

    // DELETE
    deleteLoading = false,
    deleteSuccess = false,
    deleteMessage = null,
    deleteError = null,
  } = reduxState || {};

  // =========================================================
  // LOCAL STATE
  // =========================================================

  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState(25);

  const [sortBy, setSortBy] = useState("");

  const [sortDirection, setSortDirection] = useState("asc");

  const [selectedRows, setSelectedRows] = useState([]);

  // =========================================================
  // ADD MODAL
  // =========================================================

  const [isAddModalOpen, setIsAddModalOpen] =
    useState(false);

  // =========================================================
  // EDIT MODAL
  // =========================================================

  const [isEditModalOpen, setIsEditModalOpen] =
    useState(false);

  // =========================================================
  // SELECTED EDIT ROW
  // =========================================================

  const [selectedLifestyle, setSelectedLifestyle] =
    useState(null);

  // =========================================================
  // FETCH API DATA
  // =========================================================

  useEffect(() => {
    dispatch(lifestyleCategoriesFetchRequest());
  }, [dispatch]);

  // =========================================================
  // DELETE SUCCESS
  // =========================================================

  useEffect(() => {
    if (!deleteSuccess || !deleteMessage) {
      return;
    }

    window.alert(deleteMessage);

    setSelectedRows([]);

    dispatch(lifestyleCategoriesDeleteReset());
  }, [
    deleteSuccess,
    deleteMessage,
    dispatch,
  ]);

  // =========================================================
  // DELETE ERROR
  // =========================================================

  useEffect(() => {
    if (!deleteError) {
      return;
    }

    const message =
      typeof deleteError === "string"
        ? deleteError
        : deleteError?.message ||
          "Failed to delete lifestyle category";

    window.alert(message);

    dispatch(lifestyleCategoriesDeleteReset());
  }, [deleteError, dispatch]);

  // =========================================================
  // TABLE COLUMNS
  // =========================================================

  const columns = [
    {
      key: "id",
      label: "ID",
      sortable: true,
      width: "70px",
    },

    {
      key: "displayCode",
      label: "Code",
      sortable: true,
      width: "110px",
    },

    {
      key: "name",
      label: "Category Name",
      sortable: true,
      width: "160px",

      render: (row) => (
        <span className="font-medium text-gray-900">
          {row?.name || "-"}
        </span>
      ),
    },

    {
      key: "description",
      label: "Description",
      width: "220px",

      render: (row) => (
        <span className="text-sm text-gray-600">
          {row?.description || "-"}
        </span>
      ),
    },

    {
      key: "selectionType",
      label: "Selection Type",
      sortable: true,
      width: "140px",

      render: (row) => (
        <span className="capitalize text-gray-700">
          {row?.selectionType || "-"}
        </span>
      ),
    },

    {
      key: "sortOrder",
      label: "Sort Order",
      sortable: true,
      width: "110px",

      render: (row) => (
        <span>
          {row?.sortOrder ?? "-"}
        </span>
      ),
    },

    {
      key: "status",
      label: "Status",
      sortable: true,
      width: "110px",

      render: (row) => {
        const status = String(
          row?.status || ""
        ).toLowerCase();

        return (
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
              status === "active"
                ? "bg-green-50 text-green-600"
                : "bg-red-50 text-red-500"
            }`}
          >
            {row?.status || "-"}
          </span>
        );
      },
    },

    {
      key: "_count",
      label: "Lifestyles",
      width: "100px",

      render: (row) => (
        <span>
          {row?._count?.lifestyles ?? 0}
        </span>
      ),
    },

    {
      key: "createdById",
      label: "Created By",
      sortable: true,
      width: "110px",

      render: (row) => (
        <span>
          {row?.createdById || "-"}
        </span>
      ),
    },

    {
      key: "updatedById",
      label: "Updated By",
      sortable: true,
      width: "110px",

      render: (row) => (
        <span>
          {row?.updatedById || "-"}
        </span>
      ),
    },

    {
      key: "createdAt",
      label: "Created Date",
      sortable: true,
      width: "180px",

      render: (row) => {
        if (!row?.createdAt) {
          return "-";
        }

        const date = new Date(
          row.createdAt
        );

        if (
          Number.isNaN(
            date.getTime()
          )
        ) {
          return row.createdAt;
        }

        return date.toLocaleString();
      },
    },

    {
      key: "updatedAt",
      label: "Updated Date",
      sortable: true,
      width: "180px",

      render: (row) => {
        if (!row?.updatedAt) {
          return "-";
        }

        const date = new Date(
          row.updatedAt
        );

        if (
          Number.isNaN(
            date.getTime()
          )
        ) {
          return row.updatedAt;
        }

        return date.toLocaleString();
      },
    },
  ];

  // =========================================================
  // SEARCH
  // ID + CATEGORY NAME + ACTIVE / INACTIVE
  // =========================================================

  const filteredData = useMemo(() => {
    const data = Array.isArray(
      lifestyleCategories
    )
      ? lifestyleCategories
      : [];

    const searchValue = search
      .trim()
      .toLowerCase();

    if (!searchValue) {
      return data;
    }

    return data.filter((item) => {
      const id = String(
        item?.id ?? ""
      )
        .trim()
        .toLowerCase();

      const categoryName = String(
        item?.name ?? ""
      )
        .trim()
        .toLowerCase();

      const status = String(
        item?.status ?? ""
      )
        .trim()
        .toLowerCase();

      // -----------------------------------------------------
      // Exact status filtering
      //
      // Important:
      // "inactive" contains the word "active".
      // So status should use exact matching.
      // -----------------------------------------------------

      if (
        searchValue === "active" ||
        searchValue === "inactive"
      ) {
        return status === searchValue;
      }

      // -----------------------------------------------------
      // Search ID or Category Name
      // -----------------------------------------------------

      return (
        id.includes(searchValue) ||
        categoryName.includes(searchValue)
      );
    });
  }, [
    search,
    lifestyleCategories,
  ]);

  // =========================================================
  // SORT
  // =========================================================

  const sortedData = useMemo(() => {
    if (!sortBy) {
      return filteredData;
    }

    return [...filteredData].sort(
      (a, b) => {
        let firstValue =
          a?.[sortBy];

        let secondValue =
          b?.[sortBy];

        if (sortBy === "_count") {
          firstValue =
            a?._count?.lifestyles ??
            0;

          secondValue =
            b?._count?.lifestyles ??
            0;
        }

        if (
          firstValue == null &&
          secondValue == null
        ) {
          return 0;
        }

        if (firstValue == null) {
          return 1;
        }

        if (secondValue == null) {
          return -1;
        }

        if (
          typeof firstValue ===
            "number" &&
          typeof secondValue ===
            "number"
        ) {
          return sortDirection ===
            "asc"
            ? firstValue -
                secondValue
            : secondValue -
                firstValue;
        }

        const firstString =
          String(
            firstValue
          ).toLowerCase();

        const secondString =
          String(
            secondValue
          ).toLowerCase();

        return sortDirection ===
          "asc"
          ? firstString.localeCompare(
              secondString
            )
          : secondString.localeCompare(
              firstString
            );
      }
    );
  }, [
    filteredData,
    sortBy,
    sortDirection,
  ]);

  // =========================================================
  // PAGINATION
  // =========================================================

  const paginatedData = useMemo(() => {
    const startIndex =
      (page - 1) * pageSize;

    const endIndex =
      startIndex + pageSize;

    return sortedData.slice(
      startIndex,
      endIndex
    );
  }, [
    sortedData,
    page,
    pageSize,
  ]);

  // =========================================================
  // KEEP CURRENT PAGE VALID
  // =========================================================

  useEffect(() => {
    const totalPages = Math.max(
      1,
      Math.ceil(
        sortedData.length /
          pageSize
      )
    );

    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [
    sortedData.length,
    pageSize,
    page,
  ]);

  // =========================================================
  // SEARCH CHANGE
  // =========================================================

  const handleSearchChange = (
    value
  ) => {
    setSearch(value);

    // Always return to first page
    // when user searches
    setPage(1);
  };

  // =========================================================
  // PAGE SIZE
  // =========================================================

  const handlePageSizeChange = (
    size
  ) => {
    setPageSize(size);
    setPage(1);
  };

  // =========================================================
  // SORT
  // =========================================================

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

  // =========================================================
  // ADD
  // =========================================================

  const handleAddLifestyle =
    () => {
      setIsAddModalOpen(true);
    };

  // =========================================================
  // CLOSE ADD
  // =========================================================

  const handleCloseAddModal =
    () => {
      setIsAddModalOpen(false);
    };

  // =========================================================
  // EDIT
  // =========================================================

  const handleEditLifestyle = (
    row
  ) => {
    console.log(
      "EDIT SELECTED ROW:",
      row
    );

    console.log(
      "EDIT PUBLIC ID:",
      row?.publicId
    );

    if (!row?.publicId) {
      console.error(
        "publicId missing from selected lifestyle category"
      );

      window.alert(
        "Public ID is missing for this lifestyle category"
      );

      return;
    }

    // Clear previous edit response
    dispatch(
      lifestyleCategoriesEditReset()
    );

    // Store complete row
    setSelectedLifestyle(row);

    // Open modal
    setIsEditModalOpen(true);
  };

  // =========================================================
  // CLOSE EDIT
  // =========================================================

  const handleCloseEditModal =
    () => {
      setIsEditModalOpen(false);

      setSelectedLifestyle(null);

      dispatch(
        lifestyleCategoriesEditReset()
      );
    };

  // =========================================================
  // DELETE
  // =========================================================

  const handleDeleteLifestyle = (
    row
  ) => {
    console.log(
      "DELETE SELECTED ROW:",
      row
    );

    console.log(
      "DELETE PUBLIC ID:",
      row?.publicId
    );

    if (!row?.publicId) {
      console.error(
        "publicId missing from selected lifestyle category"
      );

      window.alert(
        "Public ID is missing for this lifestyle category"
      );

      return;
    }

    const confirmDelete =
      window.confirm(
        `Are you sure you want to delete "${
          row?.name ||
          "this lifestyle category"
        }"?`
      );

    if (!confirmDelete) {
      return;
    }

    // Clear previous DELETE state
    dispatch(
      lifestyleCategoriesDeleteReset()
    );

    // Send publicId
    dispatch(
      lifestyleCategoriesDeleteRequest(
        row.publicId
      )
    );
  };

  // =========================================================
  // BULK DELETE
  // Existing functionality unchanged
  // =========================================================

  const handleDeleteSelected = (
    ids
  ) => {
    console.log(
      "Delete selected lifestyle IDs:",
      ids
    );
  };

  // =========================================================
  // ROW CLICK
  // =========================================================

  const handleRowClick = (
    row
  ) => {
    console.log(
      "Lifestyle row clicked:",
      row
    );
  };

  // =========================================================
  // RETRY
  // =========================================================

  const handleRetry = () => {
    dispatch(
      lifestyleCategoriesFetchRequest()
    );
  };

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-5 lg:p-6">

      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <div className="mb-5">
        <h1 className="text-xl font-semibold text-gray-900">
          Lifestyle Categories
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage lifestyle categories
        </p>
      </div>

      {/* =====================================================
          MAIN CARD
      ===================================================== */}

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

        {/* ===================================================
            SEARCH
        =================================================== */}

        <div className="mb-4 flex items-center justify-between gap-4">
          <TableSearch
            value={search}
            onChange={
              handleSearchChange
            }
            placeholder="Search by ID, category name or status..."
            className="w-full max-w-sm"
          />
        </div>

        {/* ===================================================
            FETCH ERROR
        =================================================== */}

        {error && !loading && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <p className="text-sm text-red-600">
              {typeof error ===
              "string"
                ? error
                : "Failed to load lifestyle categories"}
            </p>

            <button
              type="button"
              onClick={
                handleRetry
              }
              className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* ===================================================
            DELETE LOADING
        =================================================== */}

        {deleteLoading && (
          <div className="mb-4 flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600" />

            <p className="text-sm font-medium text-blue-600">
              Deleting lifestyle
              category...
            </p>
          </div>
        )}

        {/* ===================================================
            LOADING / TABLE
        =================================================== */}

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />

              <p className="text-sm text-gray-500">
                Loading lifestyle
                categories...
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* ================================================
                TABLE
            ================================================ */}

            <DataTable
              columns={columns}
              data={
                paginatedData
              }
              rowKey="id"

              // Selection
              selectable

              selectedRows={
                selectedRows
              }

              onSelectRows={
                setSelectedRows
              }

              // Sorting
              sortBy={sortBy}

              sortDirection={
                sortDirection
              }

              onSortChange={
                handleSortChange
              }

              // Row click
              onRowClick={
                handleRowClick
              }

              // Add
              onAdd={
                handleAddLifestyle
              }

              addLabel="Add Lifestyle"

              // Edit
              onEditRow={
                handleEditLifestyle
              }

              // Delete
              onDeleteRow={
                handleDeleteLifestyle
              }

              // Bulk Delete
              onDeleteSelected={
                handleDeleteSelected
              }

              deleteSelectedLabel="Delete selected"

              // Empty
              emptyMessage={
                search
                  ? `No lifestyle categories found for "${search}"`
                  : "No lifestyle categories found"
              }
            />

            {/* ================================================
                PAGINATION
            ================================================ */}

            <TablePagination
              page={page}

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
            />
          </>
        )}
      </div>

      {/* =====================================================
          ADD MODAL
      ===================================================== */}

      <LifestyleAddCategories
        isOpen={
          isAddModalOpen
        }

        onClose={
          handleCloseAddModal
        }
      />

      {/* =====================================================
          EDIT MODAL
      ===================================================== */}

      <LifestyleEditCategories
        isOpen={
          isEditModalOpen
        }

        onClose={
          handleCloseEditModal
        }

        category={
          selectedLifestyle
        }
      />
    </div>
  );
};

export default LifestyleCategories;