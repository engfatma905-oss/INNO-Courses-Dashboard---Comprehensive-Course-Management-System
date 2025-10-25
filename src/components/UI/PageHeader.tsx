import React from 'react';
import { cn } from '@/utils/cn';

interface PageHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  children?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  right,
  className,
  contentClassName,
  children
}) => {
  return (
    <div
      className={cn(
        'rounded-2xl shadow-lg p-8',
        className
      )}
      style={{
        background: 'linear-gradient(85.19deg, #FFFFFF 0.93%, #B3CFFF 99.84%)'
      }}
    >
      <div className={cn('flex items-center justify-between', contentClassName)}>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold" style={{ color: 'rgba(21, 29, 39, 1)' }}>
            {title}
          </h1>
          {subtitle ? (
            <p className="text-lg" style={{ color: '#797979' }}>
              {subtitle}
            </p>
          ) : null}
          {children}
        </div>
        {right ? <div className="flex-shrink-0">{right}</div> : null}
      </div>
    </div>
  );
};

export default PageHeader;