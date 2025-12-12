import React, { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle, XCircle, ScanFace } from 'lucide-react';

interface BiometricAuthProps {
  onComplete: (success: boolean) => void;
}

const BiometricAuth: React.FC<BiometricAuthProps> = ({ onComplete }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'idle' | 'scanning' | 'success' | 'failed'>('idle');

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setStatus('scanning');
      // Simulate scanning delay
      setTimeout(() => {
        setStatus('success');
        setTimeout(() => onComplete(true), 1500);
      }, 3000);
    } catch (err) {
      console.error("Camera error", err);
      setStatus('failed');
      setTimeout(() => onComplete(false), 2000);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-200">
        <div className="text-center mb-4">
          <h3 className="text-xl font-bold text-gray-800 flex items-center justify-center gap-2">
            <ScanFace className="w-6 h-6 text-hospital-600" />
            Biometric Verification
          </h3>
          <p className="text-sm text-gray-500">Align your face with the camera to access patient data.</p>
        </div>

        <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden mb-6 ring-4 ring-gray-100">
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline
            className={`w-full h-full object-cover ${status === 'success' ? 'opacity-50' : ''}`}
          />
          
          {/* Overlay Scanner Animation */}
          {status === 'scanning' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-1 bg-green-400 absolute top-0 animate-[scan_2s_ease-in-out_infinite] shadow-[0_0_10px_rgba(74,222,128,0.8)]"></div>
              <div className="border-2 border-white/30 rounded-lg w-48 h-48 absolute"></div>
            </div>
          )}

          {status === 'success' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-green-500/20">
              <CheckCircle className="w-16 h-16 text-green-500 drop-shadow-lg" />
              <span className="text-white font-bold text-lg mt-2 drop-shadow-md">Verified</span>
            </div>
          )}

           {status === 'failed' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-500/20">
              <XCircle className="w-16 h-16 text-red-500 drop-shadow-lg" />
              <span className="text-white font-bold text-lg mt-2 drop-shadow-md">Access Denied</span>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center text-xs text-gray-400">
          <span>Security Level: High</span>
          <span>Liveness Check: Active</span>
        </div>
      </div>
      <style>{`
        @keyframes scan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default BiometricAuth;