import React, { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-3xl lg:text-4xl font-display font-extrabold bg-gradient-to-r from-teal-600 via-yellow-500 to-pink-500 bg-clip-text text-transparent drop-shadow-sm">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-base font-semibold text-teal-700">{description}</p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
