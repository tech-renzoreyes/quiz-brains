export function formatDate(ms) {
  if (!ms) return "Fecha desconocida";
  return new Date(ms).toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'medium', timeStyle: 'short' });
}

export function formatShortDate(ms) {
  if (!ms) return "";
  const d = new Date(ms);
  return d.toLocaleDateString('es-PE', { 
    timeZone: 'America/Lima', 
    day: 'numeric', 
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}
