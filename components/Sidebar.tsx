import React from 'react';
import { AgentType } from '../types';
import { Shield, UserPlus, Calendar, FileText, CreditCard } from 'lucide-react';

interface SidebarProps {
  activeAgent: AgentType;
  onSelectAgent: (agent: AgentType) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeAgent, onSelectAgent }) => {
  const menuItems = [
    { type: AgentType.ORCHESTRATOR, icon: Shield, label: 'Orchestrator' },
    { type: AgentType.REGISTRATION, icon: UserPlus, label: 'Pendaftaran' },
    { type: AgentType.APPOINTMENTS, icon: Calendar, label: 'Janji Temu' },
    { type: AgentType.EMR, icon: FileText, label: 'Rekam Medis' },
    { type: AgentType.BILLING, icon: CreditCard, label: 'Penagihan' },
  ];

  return (
    <div className="w-20 bg-hospital-900 flex flex-col items-center py-6 gap-6 shadow-lg z-20 h-full border-r border-hospital-800">
      {menuItems.map((item) => (
        <button
          key={item.type}
          onClick={() => onSelectAgent(item.type)}
          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 group relative ${
            activeAgent === item.type
              ? 'bg-hospital-500 text-white shadow-lg shadow-hospital-500/30 scale-105'
              : 'text-hospital-300 hover:bg-hospital-800 hover:text-white'
          }`}
        >
          <item.icon size={24} strokeWidth={1.5} />
          {/* Tooltip */}
          <span className="absolute left-16 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-md">
            {item.label}
          </span>
          {activeAgent === item.type && (
            <div className="absolute -right-4 w-1 h-8 bg-hospital-500 rounded-l-full"></div>
          )}
        </button>
      ))}
    </div>
  );
};

export default Sidebar;