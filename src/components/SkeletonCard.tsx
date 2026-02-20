import { motion } from 'framer-motion';

export const SkeletonCard = () => {
  return (
    <div className="rounded-2xl shadow-lg overflow-hidden border-2 border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-800">
      {/* Image Skeleton */}
      <div className="h-40 sm:h-48 bg-gray-200 dark:bg-gray-700 animate-pulse relative">
        <div className="absolute top-3 right-3 w-16 h-8 bg-gray-300 dark:bg-gray-600 rounded-full animate-pulse" />
      </div>

      {/* Content Skeleton */}
      <div className="p-4 sm:p-5 space-y-3">
        {/* Title */}
        <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />

        {/* Subtitle / Marathi Name */}
        <div className="h-4 w-1/2 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />

        {/* Description lines */}
        <div className="space-y-2 pt-1">
          <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
          <div className="h-3 w-5/6 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
        </div>

        {/* Button Skeleton */}
        <div className="pt-2">
          <div className="h-10 sm:h-12 w-full bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
        </div>
      </div>
    </div>
  );
};
