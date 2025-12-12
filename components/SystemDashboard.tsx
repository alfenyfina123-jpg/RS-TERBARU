import React from 'react';
import { Activity, Database, Server, ShieldCheck, DollarSign, Users } from 'lucide-react';
import { SystemMetric } from '../types';

const SystemDashboard: React.FC = () => {
  const metrics: SystemMetric[] = [
    { name: 'SATUSEHAT Queue', value: '0 Pending', status: 'healthy' },
    { name: 'RabbitMQ Status', value: 'Active', status: 'healthy' },
    { name: 'RME Storage', value: 'Encrypted', status: 'healthy' },
    { name: 'Error Rate', value: '0.00%', status: 'healthy' },
  ];

  return (
    <div className="bg-white border-b border-gray-200 p-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Identity */}
        <div className="flex items-center gap-3">
          <div className="bg-hospital-600 p-2 rounded-lg shadow-md">
            <Activity className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800 leading-tight">SIMRS Orchestrator</h1>
            <p className="text-xs text-gray-500">FHIR Compliant • Asynchronous Core</p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {metrics.map((m) => (
            <div key={m.name} className="flex flex-col bg-gray-50 p-2 rounded border border-gray-100 min-w-[120px]">
              <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">{m.name}</span>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${m.status === 'healthy' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-sm font-medium text-gray-700">{m.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SystemDashboard;