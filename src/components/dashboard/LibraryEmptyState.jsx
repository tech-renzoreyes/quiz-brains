import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FileText, Plus } from "lucide-react";

export default function LibraryEmptyState({
  searchQuery,
  setSearchQuery,
  selectedCourseFilter,
  setSelectedCourseFilter,
}) {
  return (
    <div className="text-center py-16 bg-white/[0.02] border border-dashed border-white/10 rounded-3xl p-8 space-y-4">
      <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto text-white/30">
        <FileText className="w-8 h-8" />
      </div>
      <div>
        <h3 className="text-lg font-bold text-white">
          {searchQuery || selectedCourseFilter !== "all" 
            ? "No se encontraron quizzes con esos filtros" 
            : "Aún no tienes quizzes creados"}
        </h3>
        <p className="text-white/40 text-xs mt-1 max-w-sm mx-auto">
          {searchQuery || selectedCourseFilter !== "all"
            ? "Prueba cambiando el término de búsqueda o seleccionando otra clase."
            : "Crea tu primer cuestionario manualmente o genéralo en segundos con Inteligencia Artificial."}
        </p>
      </div>
      {searchQuery || selectedCourseFilter !== "all" ? (
        <Button
          onClick={() => { setSearchQuery(""); setSelectedCourseFilter("all"); }}
          variant="outline"
          size="sm"
          className="border-white/20 text-white rounded-xl text-xs"
        >
          Restablecer Filtros
        </Button>
      ) : (
        <Link to="/create-quiz">
          <Button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl px-6 h-10 text-xs shadow-lg shadow-green-500/25">
            <Plus className="w-4 h-4 mr-1.5" /> Crear mi primer Quiz
          </Button>
        </Link>
      )}
    </div>
  );
}
