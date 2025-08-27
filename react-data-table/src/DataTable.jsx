import React, { useState } from "react";
import sampleData from "./data/sampleData.json";

const avatarColors = [
  "bg-purple-600",
  "bg-green-500",
  "bg-blue-500",
  "bg-pink-600",
  "bg-yellow-500",
  "bg-red-600",
];

const getColorByIndex = (index) => avatarColors[index % avatarColors.length];

const columnsDefinition = [
  { key: "name", label: "name" },
  { key: "date", label: "date" },
  { key: "status", label: "status" },
  { key: "amount", label: "amount" },
  { key: "talentCard", label: "" }, // Action column for button
];

const getInitials = (name) => {
  const parts = name.split(" ");
  return parts.length > 1 ? parts[0][0] + parts[1][0] : name.substring(0, 2);
};

const DataTable = () => {
  const [sortKey, setSortKey] = useState("id");
  const [sortOrder, setSortOrder] = useState("asc");
  const [filterText, setFilterText] = useState("");
  const [page, setPage] = useState(1);

  const [dateRange, setDateRange] = useState({ min: "", max: "" });
  const [amountRange, setAmountRange] = useState({ min: "", max: "" });

  const [columnVisibility, setColumnVisibility] = useState({
    name: true,
    date: true,
    status: true,
    amount: true,
    talentCard: true,
  });

  const rowsPerPage = 10;

  const filteredData = sampleData.filter((item) => {
    const nameMatch = item.name
      .toLowerCase()
      .includes(filterText.toLowerCase());

    const itemDate = new Date(item.date);
    const minDate = dateRange.min ? new Date(dateRange.min) : null;
    const maxDate = dateRange.max ? new Date(dateRange.max) : null;
    const dateMatch =
      (!minDate || itemDate >= minDate) && (!maxDate || itemDate <= maxDate);

    const minAmount = amountRange.min ? parseFloat(amountRange.min) : null;
    const maxAmount = amountRange.max ? parseFloat(amountRange.max) : null;
    const amountMatch =
      (!minAmount || item.amount >= minAmount) &&
      (!maxAmount || item.amount <= maxAmount);

    return nameMatch && dateMatch && amountMatch;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    let valA = a[sortKey];
    let valB = b[sortKey];

    if (typeof valA === "string") valA = valA.toLowerCase();
    if (typeof valB === "string") valB = valB.toLowerCase();

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedData.length / rowsPerPage);
  const paginatedData = sortedData.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const toggleColumnVisibility = (key) => {
    setColumnVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSort = (key) => {
    if (sortKey === key) setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const resetFilters = () => {
    setFilterText("");
    setDateRange({ min: "", max: "" });
    setAmountRange({ min: "", max: "" });
    setPage(1);
  };

  return (
    <div className="max-w-full p-6 bg-white rounded-lg shadow-md">
      {/* Filters */}
      <div className="mb-5 flex flex-wrap items-center gap-4">
        <input
          type="text"
          placeholder="Filter by name"
          className="p-2 border rounded flex-grow max-w-xs"
          value={filterText}
          onChange={(e) => {
            setFilterText(e.target.value);
            setPage(1);
          }}
        />

        <div className="flex gap-2 items-center border p-2 rounded">
          <label className="text-sm text-gray-500">Date From:</label>
          <input
            type="date"
            className="border rounded p-1"
            value={dateRange.min}
            onChange={(e) => {
              setDateRange((prev) => ({ ...prev, min: e.target.value }));
              setPage(1);
            }}
          />
          <label className="text-sm text-gray-500">Date To:</label>
          <input
            type="date"
            className="border rounded p-1"
            value={dateRange.max}
            onChange={(e) => {
              setDateRange((prev) => ({ ...prev, max: e.target.value }));
              setPage(1);
            }}
          />
        </div>

        <div className="flex gap-2 items-center border p-2 rounded">
          <label className="text-sm text-gray-500">Amount Min:</label>
          <input
            type="number"
            className="border rounded p-1 w-24"
            value={amountRange.min}
            onChange={(e) => {
              setAmountRange((prev) => ({ ...prev, min: e.target.value }));
              setPage(1);
            }}
          />
          <label className="text-sm text-gray-500">Amount Max:</label>
          <input
            type="number"
            className="border rounded p-1 w-24"
            value={amountRange.max}
            onChange={(e) => {
              setAmountRange((prev) => ({ ...prev, max: e.target.value }));
              setPage(1);
            }}
          />
        </div>

        <button
          onClick={resetFilters}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
        >
          Reset Filters
        </button>

        <div className="ml-auto relative">
          <button className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
            Manage Columns
          </button>
          <div className="absolute top-full right-0 mt-2 bg-white border rounded shadow-lg p-4 z-10">
            {columnsDefinition.map((col) => (
              <label
                key={col.key}
                className="flex items-center gap-2 mb-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={columnVisibility[col.key]}
                  onChange={() => toggleColumnVisibility(col.key)}
                />
                <span>{col.label || col.key}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-y-1 text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-gray-500 font-semibold text-left select-none">
              {columnsDefinition.map(
                (col) =>
                  columnVisibility[col.key] && (
                    <th
                      key={col.key}
                      className={`py-3 px-3 cursor-pointer ${
                        col.key !== "talentCard" ? "" : "text-right"
                      }`}
                      onClick={() =>
                        col.key !== "talentCard" ? handleSort(col.key) : null
                      }
                      style={{ minWidth: "max-content" }}
                    >
                      {col.label}
                      {sortKey === col.key &&
                        (col.key !== "talentCard" ? (
                          <span className="ml-1">
                            {sortOrder === "asc" ? "▲" : "▼"}
                          </span>
                        ) : null)}
                    </th>
                  )
              )}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={
                    columnsDefinition.filter((col) => columnVisibility[col.key])
                      .length
                  }
                  className="text-center p-4 text-gray-400"
                >
                  No matching records found.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr
                  key={row.id}
                  className={`${
                    idx % 2 === 0 ? "" : "bg-gray-50"
                  } hover:bg-blue-50`}
                >
                  {columnVisibility.name && (
                    <td className="py-3 px-3 whitespace-nowrap flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold ${getColorByIndex(
                          idx
                        )}`}
                      >
                        {getInitials(row.name)}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-700">
                          {row.name}
                        </div>
                      </div>
                    </td>
                  )}

                  {columnVisibility.date && (
                    <td className="py-3 px-3 whitespace-nowrap font-medium text-gray-600">
                      {row.date}
                    </td>
                  )}

                  {columnVisibility.status && (
                    <td className="py-3 px-3 whitespace-nowrap font-medium text-gray-600">
                      {row.status}
                    </td>
                  )}

                  {columnVisibility.amount && (
                    <td className="py-3 px-3 whitespace-nowrap font-medium text-gray-600">
                      {row.amount}
                    </td>
                  )}

                  {columnVisibility.talentCard && (
                    <td className="py-3 px-3 whitespace-nowrap text-right">
                      <button
                        className="text-blue-600 font-semibold flex items-center gap-1 hover:underline"
                        onClick={() =>
                          alert(`Talent card clicked for ${row.name}`)
                        }
                      >
                        Talent Card{" "}
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center gap-2 mt-4">
        <button
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
          className="px-3 py-1 rounded border border-gray-300 disabled:opacity-50"
        >
          Prev
        </button>

        {[...Array(totalPages)].map((_, idx) => {
          const pageNumber = idx + 1;
          return (
            <button
              key={pageNumber}
              onClick={() => setPage(pageNumber)}
              className={`px-3 py-1 rounded border ${
                pageNumber === page
                  ? "bg-blue-600 text-white"
                  : "border-gray-300"
              }`}
            >
              {pageNumber}
            </button>
          );
        })}

        <button
          onClick={() => setPage(page + 1)}
          disabled={page === totalPages}
          className="px-3 py-1 rounded border border-gray-300 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default DataTable;
