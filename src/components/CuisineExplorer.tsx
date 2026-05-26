import MealCard from "@/components/MealCard";
import type { DashboardData, MealSummary } from "@/types";

interface CuisineExplorerProps {
  meals: MealSummary[];
  mealSource: DashboardData["mealSource"];
  countryName: string;
  error?: string | null;
}

const SOURCE_LABELS: Record<DashboardData["mealSource"], string> = {
  local: "Curated dishes from your project database",
  demonym: "Local favorites from this country",
  region: "Regional highlights (closest match)",
  global: "Global picks — no local matches found",
};

export default function CuisineExplorer({
  meals,
  mealSource,
  countryName,
  error,
}: CuisineExplorerProps) {
  return (
    <section
      aria-label="Regional culinary explorer"
      className="glass-panel rounded-[2rem] p-6 shadow-xl shadow-black/5"
    >
      <header className="mb-5">
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900">
          Culinary explorer
        </h2>
        <p className="text-sm text-gray-600">
          Dishes inspired by {countryName} — {SOURCE_LABELS[mealSource]}
        </p>
        {error && (
          <p className="mt-2 inline-block rounded-full bg-amber-50 px-3 py-1.5 text-sm text-amber-800">
            {error}
          </p>
        )}
      </header>

      {meals.length === 0 ? (
        <p className="text-sm text-gray-500">No meals available right now.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {meals.map((meal) => (
            <MealCard key={meal.idMeal} meal={meal} />
          ))}
        </div>
      )}
    </section>
  );
}
