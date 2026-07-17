import React from 'react';

export const TaskCardSkeleton = () => {
  return (
    <div className="p-6 rounded-2xl border border-gray-200 dark:border-darkBorder bg-white dark:bg-darkCard animate-pulse">
      <div className="flex justify-between items-start mb-4">
        <div className="h-6 w-1/2 bg-gray-200 dark:bg-gray-800 rounded"></div>
        <div className="h-6 w-16 bg-gray-200 dark:bg-gray-800 rounded-full"></div>
      </div>
      <div className="space-y-2 mb-6">
        <div className="h-4 w-full bg-gray-200 dark:bg-gray-800 rounded"></div>
        <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-800 rounded"></div>
      </div>
      <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-800">
        <div className="h-4 w-20 bg-gray-200 dark:bg-gray-800 rounded"></div>
        <div className="h-8 w-24 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
      </div>
    </div>
  );
};

export const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="p-4 rounded-xl border border-gray-100 dark:border-darkBorder bg-white dark:bg-darkCard">
          <div className="h-4 w-16 bg-gray-200 dark:bg-gray-800 rounded mb-2"></div>
          <div className="h-8 w-24 bg-gray-200 dark:bg-gray-800 rounded"></div>
        </div>
      ))}
    </div>
  );
};
