export const rand = new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" });

export const formatDate = (value) =>
 new Date(value).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (value) =>
 new Date(value).toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" });

// badge classes for each booking status
export const STATUS_STYLES = {
 requested: "bg-amber-100 text-amber-900",
 accepted: "bg-forest-100 text-forest-800",
 delivered: "bg-forest-500 text-cream-50",
 completed: "bg-forest-800 text-cream-50",
 declined: "bg-red-100 text-red-800",
 cancelled: "bg-cream-300 text-forest-900",
};