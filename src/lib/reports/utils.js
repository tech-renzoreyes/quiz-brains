/**
 * Shared utility functions for report generation.
 */

/**
 * Format a date in Peru timezone (America/Lima, UTC-5).
 * @param {string|Date|number} date - The date to format.
 * @returns {string} Formatted date string.
 */
export function formatPeruDate(date) {
  const d = new Date(date || Date.now());
  return d.toLocaleString("es-PE", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
