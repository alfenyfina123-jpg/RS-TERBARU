import React, { useState, useEffect } from 'react';
import { AgentType, PatientDetails, Doctor } from '../types';
import { 
  FileText, Calendar, UserPlus, CreditCard, Download, Shield, Save, 
  Search, PlusCircle, Check, Activity, Thermometer, Pill, AlertCircle, FileCheck,
  Loader2, ScanFace, QrCode, Users, ChevronDown, ChevronUp, Stethoscope
} from 'lucide-react';

interface ContextPanelProps {
  activeAgent: AgentType;
  isVerified: boolean;
  patientDetails: PatientDetails | null;
  patientsList: PatientDetails[];
  setPatients: React.Dispatch<React.SetStateAction<PatientDetails[]>>;
  setActivePatientId: (id: string) => void;
  onTriggerScan: () => void;
  isScanJustCompleted: boolean;
}

const ContextPanel: React.FC<ContextPanelProps> = ({ 
  activeAgent, 
  isVerified, 
  patientDetails, 
  patientsList,
  setPatients,
  setActivePatientId,
  onTriggerScan,
  isScanJustCompleted
}) => {
  const [formStatus, setFormStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [bookedDocId, setBookedDocId] = useState<string | null>(null);
  
  // Registration Form State
  const [formData, setFormData] = useState<Partial<PatientDetails>>({
    nik: '', firstName: '', lastName: '', dob: '', gender: 'Laki-laki'
  });

  // UI State
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isPatientMenuOpen, setIsPatientMenuOpen] = useState(false);

  // Autofill effect when scan completes
  useEffect(() => {
    if (isScanJustCompleted && activeAgent === AgentType.REGISTRATION) {
       const randomId = Math.floor(Math.random() * 1000);
       setFormData({
         nik: `320124560987${randomId}`,
         firstName: 'Citra',
         lastName: `Lestari ${randomId}`,
         dob: '1990-05-20',
         gender: 'Perempuan'
       });
    }
  }, [isScanJustCompleted, activeAgent]);

  const getDoctorsForDate = (date: string): Doctor[] => {
    const day = new Date(date).getDay(); // 0 = Sunday
    const isWeekend = day === 0 || day === 6;
    const seed = date.split('-')[2]; 
    return [
      { id: '1', name: "Dr. Budi Santoso", specialty: "Spesialis Penyakit Dalam", available: !isWeekend && parseInt(seed) % 2 === 0, slots: 3 },
      { id: '2', name: "Dr. Siti Aminah", specialty: "Spesialis Anak (Pediatric)", available: !isWeekend, slots: parseInt(seed) % 5 },
      { id: '3', name: "Dr. Andi Wijaya", specialty: "Spesialis Saraf (Neurology)", available: true, slots: 5 },
      { id: '4', name: "Dr. Maya Putri", specialty: "Spesialis Kulit", available: parseInt(seed) % 3 !== 0, slots: 2 },
    ];
  };

  const doctors = getDoctorsForDate(selectedDate);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSavePatient = (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('saving');
    
    setTimeout(() => {
      const newPatient: PatientDetails = {
        nik: formData.nik as string,
        firstName: formData.firstName as string,
        lastName: formData.lastName as string,
        dob: formData.dob as string,
        gender: formData.gender as string || 'Laki-laki',
        registeredAt: new Date(),
        medicalRecord: {
           bloodPressure: '-',
           temperature: '-',
           diagnosis: 'Pemeriksaan Awal',
           doctorName: '-',
           notes: 'Pasien baru terdaftar. Belum ada riwayat medis.',
           prescriptions: [],
           lastVisit: new Date()
        },
        billing: {
            invoiceId: `INV-2023-${Math.floor(Math.random() * 1000)}`,
            status: 'BELUM LUNAS',
            total: 0,
            items: []
        }
      };
      
      setPatients(prev => [...prev, newPatient]);
      setActivePatientId(newPatient.nik); // Auto login the new patient
      setFormStatus('saved');
      
      setTimeout(() => {
        setFormStatus('idle');
        setFormData({ nik: '', firstName: '', lastName: '', dob: '', gender: 'Laki-laki' });
      }, 2000);
    }, 1500);
  };

  const handleBookAppointment = (docId: string) => {
    setBookedDocId(docId);
    setTimeout(() => {
       alert(`Janji temu berhasil dijadwalkan pada tanggal ${selectedDate}!`);
    }, 500);
  };

  const generateInvoicePDF = () => {
    const pName = patientDetails ? `${patientDetails.firstName} ${patientDetails.lastName}` : "Tamu Umum";
    const pNik = patientDetails ? patientDetails.nik : "-";
    const invNo = patientDetails?.billing?.invoiceId || `INV-GEN-${Math.floor(Math.random() * 1000)}`;
    const date = new Date().toLocaleDateString('id-ID');
    const items = patientDetails?.billing?.items || [];
    const total = patientDetails?.billing?.total || 0;
    
    let rowsHtml = '';
    items.forEach(item => {
        rowsHtml += `
          <tr>
            <td>${item.description}</td>
            <td style="text-align: right;">Rp ${item.amount.toLocaleString('id-ID')}</td>
          </tr>
        `;
    });

    if (items.length === 0) {
        rowsHtml = '<tr><td colspan="2" style="text-align:center; padding: 20px; color: #999;">Belum ada item tagihan</td></tr>';
    }

    const htmlContent = `
      <html>
        <head>
          <title>Invoice ${invNo}</title>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; }
            .header { border-bottom: 2px solid #0284c7; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 24px; font-weight: bold; color: #0284c7; }
            .meta { display: flex; justify-content: space-between; margin-bottom: 40px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { text-align: left; border-bottom: 1px solid #ddd; padding: 10px; background: #f9fafb; }
            td { border-bottom: 1px solid #eee; padding: 10px; }
            .total { text-align: right; font-size: 20px; font-weight: bold; margin-top: 20px; }
            .footer { margin-top: 50px; font-size: 12px; color: #888; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
            .badge { background: #fee2e2; color: #991b1b; padding: 5px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; }
          </style>
        </head>
        <body onload="window.print()">
          <div class="header">
            <div class="logo">RSUD SMART SYSTEM</div>
            <div>Jl. Kesehatan No. 1, Jakarta</div>
          </div>
          
          <div class="meta">
            <div>
              <strong>Ditagihkan Kepada:</strong><br>
              ${pName}<br>
              NIK: ${pNik}
            </div>
            <div style="text-align: right;">
              <strong>Nomor Invoice:</strong> ${invNo}<br>
              <strong>Tanggal:</strong> ${date}<br>
              <span class="badge">${patientDetails?.billing?.status || 'UNKNOWN'}</span>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Deskripsi Layanan</th>
                <th style="text-align: right;">Harga</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="total">
            Total Tagihan: Rp ${total.toLocaleString('id-ID')}
          </div>

          <div class="footer">
            Dokumen ini dicetak otomatis oleh Sistem Informasi RSUD Smart.
          </div>
        </body>
      </html>
    `;

    // Using window.open directly to avoid Blob Not Found errors
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close(); // Important for some browsers
    } else {
      alert("Pop-up diblokir. Mohon izinkan pop-up untuk mencetak Invoice.");
    }
  };

  if (activeAgent === AgentType.ORCHESTRATOR) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-gradient-to-br from-gray-50 to-white">
        <div className="w-20 h-20 bg-hospital-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
           <Shield className="w-10 h-10 text-hospital-300" />
        </div>
        <h3 className="text-gray-800 font-semibold text-lg">Sistem Siap</h3>
        <p className="text-sm text-gray-500 mt-2 max-w-xs leading-relaxed">
          Pilih menu di sidebar kiri untuk memulai alur kerja.
        </p>
      </div>
    );
  }

  // Key prop forces re-render of content when patient changes
  return (
    <div className="h-full flex flex-col w-full font-sans">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 bg-white">
        <h2 className="text-base font-bold text-gray-800 flex items-center gap-2.5">
          <div className={`p-2 rounded-lg ${
            activeAgent === AgentType.REGISTRATION ? 'bg-blue-100 text-blue-600' :
            activeAgent === AgentType.APPOINTMENTS ? 'bg-purple-100 text-purple-600' :
            activeAgent === AgentType.EMR ? 'bg-teal-100 text-teal-600' :
            'bg-orange-100 text-orange-600'
          }`}>
            {activeAgent === AgentType.REGISTRATION && <UserPlus className="w-5 h-5" />}
            {activeAgent === AgentType.APPOINTMENTS && <Calendar className="w-5 h-5" />}
            {activeAgent === AgentType.EMR && <FileText className="w-5 h-5" />}
            {activeAgent === AgentType.BILLING && <CreditCard className="w-5 h-5" />}
          </div>
          <span className="tracking-tight">
            {activeAgent === AgentType.REGISTRATION && "Pendaftaran"}
            {activeAgent === AgentType.APPOINTMENTS && "Jadwal"}
            {activeAgent === AgentType.EMR && "Rekam Medis"}
            {activeAgent === AgentType.BILLING && "Kasir"}
          </span>
        </h2>
      </div>

      <div className="flex-1 p-6 overflow-y-auto bg-gray-50/50">
        
        {/* PATIENT SELECTOR / STATUS CARD */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 z-30 relative">
          <div className="flex justify-between items-center">
             <div>
                <p className="text-xs text-gray-400 font-semibold uppercase">Pasien Aktif</p>
                {patientDetails ? (
                   <>
                    <p className="text-sm font-bold text-gray-800">{patientDetails.firstName} {patientDetails.lastName}</p>
                    <p className="text-xs text-gray-500 font-mono">{patientDetails.nik}</p>
                   </>
                ) : (
                    <p className="text-sm font-bold text-gray-400 italic">Belum ada pasien dipilih</p>
                )}
             </div>
             
             {/* IMPROVED Dropdown: Click based instead of hover */}
             <div className="relative">
                <button 
                  onClick={() => setIsPatientMenuOpen(!isPatientMenuOpen)}
                  className="flex items-center gap-1 text-xs bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200 transition-colors"
                >
                   <Users className="w-3 h-3 text-gray-500" />
                   <span>Ganti Pasien</span>
                   {isPatientMenuOpen ? <ChevronUp className="w-3 h-3 text-gray-400" /> : <ChevronDown className="w-3 h-3 text-gray-400" />}
                </button>
                
                {isPatientMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-200 shadow-xl rounded-lg z-50 animate-in fade-in slide-in-from-top-2">
                     <div className="p-1 max-h-60 overflow-y-auto">
                        {patientsList.map(p => (
                          <button 
                            key={p.nik}
                            onClick={() => {
                              setActivePatientId(p.nik);
                              setIsPatientMenuOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 text-xs rounded-md transition-colors flex items-center justify-between group ${
                              patientDetails?.nik === p.nik 
                                ? 'bg-hospital-50 font-bold text-hospital-700' 
                                : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <span>{p.firstName} {p.lastName}</span>
                            {patientDetails?.nik === p.nik && <Check className="w-3 h-3" />}
                          </button>
                        ))}
                        {patientsList.length === 0 && <div className="text-xs text-gray-400 p-3 text-center">Database kosong</div>}
                     </div>
                  </div>
                )}
             </div>
          </div>
        </div>

        {/* Security Warning */}
        {!isVerified && activeAgent === AgentType.EMR && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-amber-800">Akses Terbatas</h4>
              <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                Identitas belum terverifikasi secara biometrik. Data sensitif disembunyikan.
              </p>
            </div>
          </div>
        )}

        {/* CONTENT AREA with Key for Reactivity */}
        <div key={patientDetails?.nik || 'empty'}>
          {/* --- FITUR 1: INPUT DATA PASIEN (REGISTRATION) --- */}
          {activeAgent === AgentType.REGISTRATION && (
            <div className="space-y-5">
              <div 
                onClick={onTriggerScan}
                className="bg-blue-50 border border-blue-200 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors group"
              >
                 <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform">
                   <ScanFace className="w-6 h-6 text-blue-600" />
                 </div>
                 <span className="text-sm font-bold text-blue-800">Scan Wajah / E-KTP Baru</span>
                 <span className="text-xs text-blue-600 mt-1">Isi otomatis formulir pendaftaran</span>
              </div>

              <form onSubmit={handleSavePatient} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-gray-700 border-b border-gray-100 pb-2">Formulir Pasien Baru</h3>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">NIK (KTP)</label>
                  <input 
                    name="nik" onChange={handleInputChange} value={formData.nik}
                    type="text" placeholder="3201xxxxxxxxxxxx" 
                    className="w-full text-sm border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-hospital-500 outline-none transition-all" required 
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Nama Depan</label>
                    <input 
                      name="firstName" onChange={handleInputChange} value={formData.firstName}
                      type="text" placeholder="Nama" 
                      className="w-full text-sm border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-hospital-500 outline-none transition-all" required 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Nama Belakang</label>
                    <input 
                      name="lastName" onChange={handleInputChange} value={formData.lastName}
                      type="text" placeholder="Keluarga" 
                      className="w-full text-sm border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-hospital-500 outline-none transition-all" required 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Tanggal Lahir</label>
                  <input 
                    name="dob" onChange={handleInputChange} value={formData.dob}
                    type="date" 
                    className="w-full text-sm border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-hospital-500 outline-none transition-all text-gray-600" required 
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Jenis Kelamin</label>
                  <div className="relative">
                    <select 
                      name="gender" onChange={handleInputChange} value={formData.gender}
                      className="w-full text-sm border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-hospital-500 outline-none transition-all appearance-none bg-white"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={formStatus === 'saving' || formStatus === 'saved'}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold shadow-md transition-all transform active:scale-95 mt-4 ${
                    formStatus === 'saved' 
                      ? 'bg-green-600 text-white' 
                      : 'bg-hospital-600 hover:bg-hospital-700 text-white'
                  }`}
                >
                  {formStatus === 'idle' && <><Save className="w-5 h-5" /> Simpan ke Database</>}
                  {formStatus === 'saving' && <Loader2 className="w-5 h-5 animate-spin" />}
                  {formStatus === 'saved' && <><Check className="w-5 h-5" /> Tersimpan!</>}
                </button>
              </form>
            </div>
          )}

          {/* --- FITUR 2: JANJI TEMU (APPOINTMENTS) --- */}
          {activeAgent === AgentType.APPOINTMENTS && (
            <div className="space-y-4">
               {/* Date Picker Section */}
               <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <div 
                    onClick={() => setShowDatePicker(!showDatePicker)}
                    className="flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-hospital-600" />
                      <div>
                        <p className="text-xs text-gray-500 font-bold uppercase">Tanggal Kunjungan</p>
                        <p className="text-sm font-bold text-gray-800">
                           {new Date(selectedDate).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    {showDatePicker ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>
                  
                  {showDatePicker && (
                    <div className="mt-4 pt-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                       <label className="text-xs text-gray-500 block mb-1">Pilih Tanggal Lain:</label>
                       <input 
                         type="date" 
                         value={selectedDate}
                         onChange={(e) => {
                           setSelectedDate(e.target.value);
                           setBookedDocId(null); // Reset booking when date changes
                         }}
                         className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                       />
                    </div>
                  )}
               </div>

               <div className="space-y-3">
                 {doctors.map((doc) => {
                   const isBooked = bookedDocId === doc.id;
                   return (
                   <div key={doc.id} className={`bg-white border ${isBooked ? 'border-green-500 ring-1 ring-green-500' : 'border-gray-100'} rounded-xl p-3 shadow-sm hover:shadow-md transition-all flex items-center justify-between group`}>
                     <div className="flex gap-3 items-center">
                       <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm
                         ${doc.available ? 'bg-gradient-to-br from-hospital-400 to-hospital-600' : 'bg-gray-300'}
                       `}>
                         {doc.name.charAt(4)}
                       </div>
                       <div>
                         <div className="text-sm font-bold text-gray-800">{doc.name}</div>
                         <div className="text-xs text-gray-500">{doc.specialty}</div>
                         {doc.available ? (
                           <div className="text-[10px] text-green-600 mt-0.5 font-medium flex items-center gap-1">
                             <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div> {doc.slots} Slot Tersedia
                           </div>
                         ) : (
                           <div className="text-[10px] text-red-500 mt-0.5 font-medium flex items-center gap-1">
                             <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div> Tidak Praktek / Penuh
                           </div>
                         )}
                       </div>
                     </div>
                     
                     <button 
                       disabled={!doc.available || isBooked}
                       onClick={() => handleBookAppointment(doc.id)}
                       className={`text-xs px-4 py-2 rounded-lg font-medium transition-colors
                         ${isBooked 
                            ? 'bg-green-600 text-white' 
                            : doc.available 
                              ? 'bg-hospital-50 text-hospital-700 group-hover:bg-hospital-600 group-hover:text-white' 
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'}
                       `}
                     >
                       {isBooked ? 'Terjadwal' : doc.available ? 'Pilih' : 'Penuh'}
                     </button>
                   </div>
                 )})}
               </div>
            </div>
          )}

          {/* --- FITUR 3: REKAM MEDIS (EMR) --- */}
          {activeAgent === AgentType.EMR && (
            <div className="space-y-6">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Cari Riwayat Medis..." className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-hospital-500 outline-none shadow-sm" />
              </div>

              {/* Vitals Section */}
              {patientDetails?.medicalRecord ? (
                <>
                <div className="grid grid-cols-2 gap-3">
                   <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                      <div className="flex items-center gap-2 mb-1">
                        <Activity className="w-4 h-4 text-rose-500" />
                        <span className="text-xs text-gray-500 font-bold uppercase">Tekanan Darah</span>
                      </div>
                      <div className="text-lg font-bold text-gray-800">{patientDetails.medicalRecord.bloodPressure} <span className="text-xs font-normal text-gray-400">mmHg</span></div>
                   </div>
                   <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                      <div className="flex items-center gap-2 mb-1">
                        <Thermometer className="w-4 h-4 text-orange-500" />
                        <span className="text-xs text-gray-500 font-bold uppercase">Suhu Tubuh</span>
                      </div>
                      <div className="text-lg font-bold text-gray-800">{patientDetails.medicalRecord.temperature} <span className="text-xs font-normal text-gray-400">°C</span></div>
                   </div>
                </div>

                {/* Prescription Section */}
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
                    <Pill className="w-4 h-4" /> Resep Obat Aktif
                  </h4>
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                     {patientDetails.medicalRecord.prescriptions.length > 0 ? (
                        patientDetails.medicalRecord.prescriptions.map((script, idx) => (
                          <div key={idx} className="p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors last:border-0">
                            <div className="flex justify-between items-start">
                              <div className="font-semibold text-sm text-gray-800">{script.name}</div>
                              <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{script.dosage}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">{script.instructions}</p>
                         </div>
                        ))
                     ) : (
                        <div className="p-4 text-center text-xs text-gray-400 italic">
                          Tidak ada resep obat aktif saat ini.
                        </div>
                     )}
                  </div>
                </div>

                {/* Clinical Notes Summary */}
                 <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                   <div className="flex justify-between items-center mb-2">
                     <h4 className="text-xs font-bold text-slate-500 uppercase">Diagnosis & Catatan</h4>
                     <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded">{patientDetails.medicalRecord.diagnosis}</span>
                   </div>
                   <p className="text-sm text-slate-700 leading-relaxed italic">
                     "{patientDetails.medicalRecord.notes}"
                   </p>
                   <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                      <Stethoscope className="w-3 h-3" />
                      Verified by {patientDetails.medicalRecord.doctorName}
                   </div>
                </div>
                </>
              ) : (
                 <div className="text-center p-8 bg-gray-50 rounded-xl border border-gray-200 border-dashed">
                   <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                   <p className="text-sm text-gray-400">Belum ada data rekam medis untuk pasien ini.</p>
                 </div>
              )}
            </div>
          )}

          {/* --- FITUR 4: PENAGIHAN (BILLING) --- */}
          {activeAgent === AgentType.BILLING && (
            <div className="space-y-6">
               {patientDetails?.billing ? (
               <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-md">
                 <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 border-b border-gray-200 flex justify-between items-center">
                   <div>
                     <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Invoice Tagihan</div>
                     <div className="text-sm font-bold text-gray-800">#{patientDetails.billing.invoiceId}</div>
                   </div>
                   <div className={`text-xs px-2 py-1 rounded-md font-bold ${patientDetails.billing.status === 'LUNAS' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {patientDetails.billing.status}
                   </div>
                 </div>
                 
                 <div className="p-5 space-y-4">
                   {/* Item List */}
                   <div className="space-y-3">
                     {patientDetails.billing.items.map((item, idx) => (
                       <div key={idx} className="flex justify-between text-sm group">
                         <span className="text-gray-600">{item.description}</span>
                         <span className="font-medium">Rp {item.amount.toLocaleString('id-ID')}</span>
                       </div>
                     ))}
                   </div>

                   <div className="border-t-2 border-dashed border-gray-200 pt-4 mt-2">
                     <div className="flex justify-between items-end">
                       <div>
                          <span className="text-sm font-bold text-gray-500 block">Total Tagihan</span>
                          <span className="text-[10px] text-gray-400">Termasuk PPN 11%</span>
                       </div>
                       <span className="text-2xl font-bold text-gray-900">Rp {patientDetails.billing.total.toLocaleString('id-ID')}</span>
                     </div>
                     
                   </div>
                 </div>
               </div>
               ) : (
                  <div className="text-center p-8 bg-gray-50 rounded-xl border border-gray-200 border-dashed">
                   <CreditCard className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                   <p className="text-sm text-gray-400">Tidak ada tagihan aktif untuk pasien ini.</p>
                 </div>
               )}

               {/* QRIS Section (Only show if UNPAID) */}
               {patientDetails?.billing?.status === 'BELUM LUNAS' && (
               <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
                  <div className="mb-2 bg-gray-900 p-2 rounded-lg">
                    <QrCode className="w-32 h-32 text-white" />
                  </div>
                  <div className="font-bold text-gray-800 text-sm">Scan QRIS untuk Bayar</div>
                  <p className="text-xs text-gray-500 mt-1">NMID: ID102003004005</p>
                  <div className="flex gap-2 mt-3">
                    <span className="px-2 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded">BCA</span>
                    <span className="px-2 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded">GOPAY</span>
                    <span className="px-2 py-1 bg-purple-50 text-purple-600 text-[10px] font-bold rounded">OVO</span>
                  </div>
               </div>
               )}

               {/* Action Buttons */}
               <div className="space-y-3">
                  <button 
                    onClick={generateInvoicePDF}
                    disabled={!patientDetails?.billing}
                    className="w-full flex items-center justify-center gap-3 bg-hospital-600 hover:bg-hospital-700 text-white py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-hospital-600/20 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="w-5 h-5" /> Download Invoice PDF
                  </button>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContextPanel;