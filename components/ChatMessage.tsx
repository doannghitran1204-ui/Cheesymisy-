import React from 'react';
import type { Tool } from '../types';

interface SidebarProps {
  activeTool: Tool;
  setActiveTool: (tool: Tool) => void;
}

const ToolButton = ({ icon, label, isActive, onClick }: { icon: string, label: string, isActive: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`flex items-center w-full p-3 rounded-lg transition-colors ${isActive ? 'bg-primary text-white' : 'hover:bg-surface'}`}
    aria-current={isActive ? 'page' : undefined}
  >
    <span className="mr-3 text-2xl">{icon}</span>
    <span className="font-medium">{label}</span>
  </button>
);

const Sidebar: React.FC<SidebarProps> = ({ activeTool, setActiveTool }) => {
  return (
    <aside className="w-64 bg-secondary p-4 flex flex-col flex-shrink-0 h-full shadow-lg">
      <div className="mb-8 mt-2">
        <h1 className="text-2xl font-bold text-center text-text-primary">🧀 Cheesymisy</h1>
      </div>
      <nav className="flex flex-col gap-2">
        <ToolButton
          icon="💡"
          label="Generate Image"
          isActive={activeTool === 'GENERATE_IMAGE'}
          onClick={() => setActiveTool('GENERATE_IMAGE')}
        />
        <ToolButton
          icon="🎨"
          label="Create Art"
          isActive={activeTool === 'CREATE_ART'}
          onClick={() => setActiveTool('CREATE_ART')}
        />
        <ToolButton
          icon="✨"
          label="Edit Image"
          isActive={activeTool === 'EDIT_IMAGE'}
          onClick={() => setActiveTool('EDIT_IMAGE')}
        />
        <ToolButton
          icon="🧩"
          label="Combine Images"
          isActive={activeTool === 'COMBINE_IMAGES'}
          onClick={() => setActiveTool('COMBINE_IMAGES')}
        />
        <ToolButton
          icon="🔧"
          label="Restore Photo"
          isActive={activeTool === 'RESTORE_PHOTO'}
          onClick={() => setActiveTool('RESTORE_PHOTO')}
        />
        <ToolButton
          icon="✂️"
          label="Remove Background"
          isActive={activeTool === 'REMOVE_BACKGROUND'}
          onClick={() => setActiveTool('REMOVE_BACKGROUND')}
        />
        <ToolButton
          icon="🎬"
          label="Generate Video"
          isActive={activeTool === 'GENERATE_VIDEO'}
          onClick={() => setActiveTool('GENERATE_VIDEO')}
        />
      </nav>
    </aside>
  );
};

export default Sidebar;