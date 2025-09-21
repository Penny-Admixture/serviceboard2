import React from 'react';

export const Header: React.FC = () => (
  <header className="mb-6">
    <div className="flex items-center space-x-4">
      <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
        ServiceBoard
      </h1>
      <span className="text-text-secondary hidden sm:inline">•</span>
      <p className="text-text-secondary hidden sm:inline">
        Start / Stop your local stack (with live consoles)
      </p>
    </div>
  </header>
);