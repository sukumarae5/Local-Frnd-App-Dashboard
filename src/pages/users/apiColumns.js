// Builds one table column for every key the users API returns
const toLabel = (key) =>
  key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

const format = (key, value) => {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (/At$|^dateOfBirth$/.test(key)) {
    const date = new Date(value);
    return key === "dateOfBirth"
      ? date.toLocaleDateString("en-IN", { timeZone: "UTC" })
      : date.toLocaleString("en-IN");
  }
  if (Array.isArray(value)) return value.join(", ") || "-";
  if (typeof value === "object") {
    return Object.entries(value).map(([k, v]) => `${toLabel(k)}: ${v}`).join(", ");
  }
  return String(value);
};

export default function getApiColumns(rows) {
  const keys = [...new Set(rows.flatMap((row) => Object.keys(row.rawData || {})))];

  return keys.map((key) => ({
    key: `api_${key}`,
    label: toLabel(key),
    render: (row) => {
      const text = format(key, row.rawData?.[key]);
      return (
        <span title={text} className="block max-w-[240px] truncate whitespace-nowrap">
          {text}
        </span>
      );
    },
  }));
}