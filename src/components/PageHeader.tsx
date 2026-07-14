import React from 'react';

export interface PageHeaderProps {
  title: string;
  subtitle: string;
  rightElement?: React.ReactNode;
  icon?: React.ReactNode;
  color?: string;
}

export function PageHeader({ title, subtitle, rightElement, icon, color = 'brand-blue' }: PageHeaderProps) {
  // Dynamically constructed classes shouldn't use interpolation entirely if we want Tailwind to catch them,
  // but since we know our colors, we can build a safe lookup map for the icon background.
  const colorStyles: Record<string, string> = {
    'brand-red': 'bg-brand-red/10 text-brand-red',
    'brand-green': 'bg-brand-green/10 text-brand-green',
    'brand-blue': 'bg-brand-blue/10 text-brand-blue',
    'brand-yellow': 'bg-brand-yellow/20 text-[#D4AC0D]',
  };
  const activeColor = colorStyles[color] || colorStyles['brand-blue'];

  return (
    <div className="mb-10 flex items-center justify-between flex-wrap gap-5">
      <div className="flex items-center gap-5">
        {icon && (
          <div className={`w-16 h-16 rounded-[24px] ${activeColor} flex items-center justify-center shrink-0 shadow-sm border border-[var(--color-surface)]`}>
            {icon}
          </div>
        )}
        <div>
          <h2 className="text-[34px] font-extrabold tracking-tight text-txt leading-none mb-2.5">{title}</h2>
          <p className="text-[15px] font-semibold text-muted">{subtitle}</p>
        </div>
      </div>
      {rightElement && (
        <div className="shrink-0">{rightElement}</div>
      )}
    </div>
  );
}
