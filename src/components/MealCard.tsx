import { UtensilsCrossed } from "lucide-react";
import Image from "next/image";
import type { MealSummary } from "@/types";

interface MealCardProps {
  meal: MealSummary;
}

export default function MealCard({ meal }: MealCardProps) {
  return (
    <article className="group overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/80 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Image
          src={meal.strMealThumb}
          alt={meal.strMeal}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
      <div className="p-3">
        <div className="flex items-start gap-2">
          <UtensilsCrossed
            className="mt-0.5 h-4 w-4 shrink-0 text-lime-700"
            aria-hidden
          />
          <h3 className="line-clamp-2 text-sm font-semibold text-gray-900">
            {meal.strMeal}
          </h3>
        </div>
        {meal.description && (
          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-gray-600">
            {meal.description}
          </p>
        )}
      </div>
    </article>
  );
}
