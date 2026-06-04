import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
  logo?: React.ReactNode;
  items?: {
    href: string;
    label: string;
  }[];
  rightContent?: React.ReactNode;
}

export function Navbar({ 
  className, 
  logo, 
  items = [], 
  rightContent,
  ...props 
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav
      className={cn(
        'bg-background border-b px-4 py-3 flex items-center justify-between',
        className
      )}
      {...props}
    >
      <div className="flex items-center">
        {logo && <div className="mr-4">{logo}</div>}
        
        {/* Desktop menu */}
        <div className="hidden md:flex space-x-6">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
      
      {/* Right content (e.g., auth buttons) */}
      <div className="hidden md:flex items-center space-x-4">
        {rightContent}
      </div>
      
      {/* Mobile menu button */}
      <button
        className="md:hidden"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>
      
      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-background border-b p-4 z-50">
          <div className="flex flex-col space-y-4">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-4 border-t">{rightContent}</div>
          </div>
        </div>
      )}
    </nav>
  );
}