import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2 } from 'lucide-react';
import SystemDashboard from './components/SystemDashboard';
import ContextPanel from './components/ContextPanel';
import BiometricAuth from './components/BiometricAuth';
import Sidebar from './components/Sidebar';
import { AgentType, Message, PatientDetails } from './types';
import { routeQuery, chatWithSpecialist } from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'model',
      content: "Halo. Saya adalah Koordinator Sistem Rumah Sakit. Saya dapat membantu Anda dengan Pendaftaran, Janji Temu, Rekam Medis, atau Penagihan. Silakan pilih menu di kiri atau ketik permintaan Anda.",
      timestamp: new Date(),
      agent: AgentType.ORCHESTRATOR
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeAgent, setActiveAgent] = useState<AgentType>(AgentType.ORCHESTRATOR);
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  
  const [biometricContext, setBiometricContext] = useState<'LOGIN' | 'REGISTRATION'>('LOGIN');

  // --- DATABASE SIMULATION ---
  // Initial data with distinct medical records
  const [patients, setPatients] = useState<PatientDetails[]>([
    {
      nik: '3201245609870001',
      firstName: 'Budi',
      lastName: 'Santoso',
      dob: '1985-08-17',
      gender: 'Laki-laki',
      registeredAt: new Date('2023-01-01'),
      medicalRecord: {
        bloodPressure: '120/80',
        temperature: '36.5',
        diagnosis: 'Febris (Demam Ringan)',
        doctorName: 'Dr. Budi Santoso',
        notes: "Pasien mengeluh demam ringan sejak 2 hari lalu. Tidak ada tanda infeksi berat. Disarankan istirahat.",
        lastVisit: new Date(),
        prescriptions: [
          { name: 'Paracetamol 500mg', dosage: '3x1', instructions: 'Sesudah makan', price: 15000 },
          { name: 'Vitamin C Complex', dosage: '1x1', instructions: 'Pagi hari', price: 50000 }
        ]
      },
      billing: {
        invoiceId: 'INV-2023-001',
        status: 'BELUM LUNAS',
        total: 215000,
        items: [
          { description: 'Jasa Konsultasi Spesialis', amount: 150000 },
          { description: 'Farmasi & Obat', amount: 65000 }
        ]
      }
    },
    {
      nik: '3201245609870002',
      firstName: 'Siti',
      lastName: 'Aminah',
      dob: '1992-03-10',
      gender: 'Perempuan',
      registeredAt: new Date('2023-02-15'),
      medicalRecord: {
        bloodPressure: '140/90',
        temperature: '37.0',
        diagnosis: 'Hipertensi Ringan',
        doctorName: 'Dr. Andi Wijaya',
        notes: "Tekanan darah agak tinggi. Pasien mengaku sering pusing. Diet rendah garam dianjurkan.",
        lastVisit: new Date(),
        prescriptions: [
          { name: 'Amlodipine 5mg', dosage: '1x1', instructions: 'Malam hari', price: 25000 },
          { name: 'Neurobion', dosage: '1x1', instructions: 'Pagi hari', price: 45000 }
        ]
      },
      billing: {
        invoiceId: 'INV-2023-002',
        status: 'LUNAS',
        total: 220000,
        items: [
          { description: 'Jasa Konsultasi Saraf', amount: 150000 },
          { description: 'Farmasi & Obat', amount: 70000 }
        ]
      }
    }
  ]);
  
  // Initialize with the first patient so data is not empty/found
  const [activePatientId, setActivePatientId] = useState<string | null>('3201245609870001');

  const activePatient = patients.find(p => p.nik === activePatientId) || null;

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleManualAgentSwitch = (agent: AgentType) => {
    setActiveAgent(agent);
    
    // Check biometrics logic
    if ((agent === AgentType.EMR) && !isVerified) {
       setBiometricContext('LOGIN');
       setShowBiometrics(true);
    }

    const sysMsg: Message = {
      id: Date.now().toString(),
      role: 'system',
      content: `Mode dialihkan secara manual ke: ${agent}`,
      timestamp: new Date(),
      agent: AgentType.ORCHESTRATOR
    };
    setMessages(prev => [...prev, sysMsg]);
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      let targetAgent = activeAgent;
      
      const routingDecision = await routeQuery(input);
      
      if (routingDecision.targetAgent !== activeAgent && routingDecision.targetAgent !== AgentType.ORCHESTRATOR) {
         const switchMsg: Message = {
          id: Date.now().toString() + '_sys',
          role: 'system',
          content: `Mengalihkan ke ${routingDecision.targetAgent}: ${routingDecision.reasoning}`,
          timestamp: new Date(),
          agent: AgentType.ORCHESTRATOR
         };
         setMessages(prev => [...prev, switchMsg]);
         setActiveAgent(routingDecision.targetAgent as AgentType);
         targetAgent = routingDecision.targetAgent as AgentType;

         if ((targetAgent === AgentType.EMR) && !isVerified) {
           setBiometricContext('LOGIN');
           setShowBiometrics(true);
           setIsLoading(false);
           return; 
         }
      }

      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      }));

      let contextEnhancedInput = input;
      if (activePatient) {
        contextEnhancedInput += `\n[Context: Patient Name: ${activePatient.firstName} ${activePatient.lastName}, NIK: ${activePatient.nik}`;
        if (activePatient.medicalRecord) {
           contextEnhancedInput += `, Diagnosis: ${activePatient.medicalRecord.diagnosis}, Meds: ${activePatient.medicalRecord.prescriptions.map(p => p.name).join(', ')}`;
        }
        contextEnhancedInput += `]`;
      }

      const responseText = await chatWithSpecialist(targetAgent, history, contextEnhancedInput);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: new Date(),
        agent: targetAgent
      };

      setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: Date.now().toString(),
        role: 'model',
        content: "Sistem sibuk. Mohon coba lagi.",
        timestamp: new Date(),
        agent: activeAgent
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricComplete = (success: boolean) => {
    setShowBiometrics(false);
    
    if (success) {
      if (biometricContext === 'LOGIN') {
        setIsVerified(true);
        // Auto-select is now handled by initial state, but we ensure it here too
        if (!activePatientId && patients.length > 0) {
            setActivePatientId(patients[0].nik);
        }
        const msg: Message = {
          id: Date.now().toString(),
          role: 'system',
          content: "Verifikasi Biometrik Berhasil. Akses FHIR dibuka.",
          timestamp: new Date(),
          agent: activeAgent
        };
        setMessages(prev => [...prev, msg]);
      } 
    } else {
      if (biometricContext === 'LOGIN') {
        setActiveAgent(AgentType.ORCHESTRATOR);
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'model',
          content: "Verifikasi gagal. Akses ke data sensitif dibatasi.",
          timestamp: new Date(),
          agent: AgentType.ORCHESTRATOR
        }]);
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 font-sans">
      <SystemDashboard />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeAgent={activeAgent} onSelectAgent={handleManualAgentSwitch} />

        <div className="flex-1 flex flex-col bg-white relative">
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide bg-slate-50">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm
                    ${msg.role === 'user' ? 'bg-white text-gray-600 border border-gray-200' : 'bg-hospital-600 text-white'}`}>
                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`px-4 py-3 rounded-2xl shadow-sm text-sm leading-relaxed
                      ${msg.role === 'user' 
                        ? 'bg-hospital-600 text-white rounded-tr-none' 
                        : msg.role === 'system'
                          ? 'bg-yellow-50 text-yellow-800 border border-yellow-200 rounded-tl-none font-mono text-xs'
                          : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                      }`}>
                      {msg.content}
                    </div>
                    {msg.agent && msg.role !== 'user' && msg.role !== 'system' && (
                      <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider font-semibold ml-1">
                        {msg.agent}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex w-full justify-start">
                 <div className="flex max-w-[80%] gap-3">
                   <div className="w-8 h-8 rounded-full bg-hospital-600 text-white flex items-center justify-center shadow-sm">
                     <Bot size={16} />
                   </div>
                   <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                     <Loader2 className="w-4 h-4 animate-spin text-hospital-500" />
                     <span className="text-sm text-gray-500">Memproses...</span>
                   </div>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-white border-t border-gray-200">
            <div className="relative max-w-4xl mx-auto flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ketik pesan..."
                className="flex-1 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-xl focus:ring-2 focus:ring-hospital-500 focus:border-hospital-500 block w-full p-4 pl-4 shadow-sm outline-none transition-all"
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 p-2 bg-hospital-600 hover:bg-hospital-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="hidden lg:block w-[400px] shadow-xl z-10 border-l border-gray-200 bg-white">
          <ContextPanel 
            activeAgent={activeAgent} 
            isVerified={isVerified}
            patientDetails={activePatient}
            patientsList={patients}
            setPatients={setPatients}
            setActivePatientId={setActivePatientId}
            onTriggerScan={() => {
              setBiometricContext('REGISTRATION');
              setShowBiometrics(true);
            }}
            isScanJustCompleted={!showBiometrics && biometricContext === 'REGISTRATION'}
          />
        </div>
      </div>

      {showBiometrics && (
        <BiometricAuth onComplete={handleBiometricComplete} />
      )}
    </div>
  );
};

export default App;