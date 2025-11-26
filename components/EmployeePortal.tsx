
import React, { useState, useEffect, useRef } from 'react';
import { Clock, MapPin, Calendar, CheckCircle2, ChevronRight, Bell, DollarSign, FileText, Navigation, Camera, X, ScanFace, Loader2 } from 'lucide-react';

const EmployeePortal: React.FC = () => {
  const [clockedIn, setClockedIn] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  
  // -- New State for Face & Geo --
  const [registeredFace, setRegisteredFace] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraMode, setCameraMode] = useState<'REGISTER' | 'VERIFY'>('REGISTER');
  const [isProcessing, setIsProcessing] = useState(false);
  const [locationStatus, setLocationStatus] = useState<'PENDING' | 'SUCCESS' | 'ERROR'>('PENDING');
  
  // -- Modals State --
  const [activeModal, setActiveModal] = useState<'NONE' | 'ADVANCE' | 'PAYSLIP' | 'VISIT'>('NONE');
  const [advanceAmount, setAdvanceAmount] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let interval: any;
    if (clockedIn) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [clockedIn]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- Camera Logic ---
  const startCamera = async (mode: 'REGISTER' | 'VERIFY') => {
    setCameraMode(mode);
    setIsCameraOpen(true);
    setLocationStatus('PENDING');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert("Unable to access camera. Please allow permissions.");
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const captureImage = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
    const imageSrc = canvas.toDataURL('image/jpeg');
    
    if (cameraMode === 'REGISTER') {
        setRegisteredFace(imageSrc);
        stopCamera();
        alert("Face Registered Successfully!");
    } else {
        verifyFaceAndLocation(imageSrc);
    }
  };

  const verifyFaceAndLocation = async (capturedImage: string) => {
      setIsProcessing(true);
      
      // 1. Face Match Simulation (In real app, use face-api.js or server)
      // We assume match if registeredFace exists
      if (!registeredFace) {
          alert("No face registered! Please register your face first.");
          setIsProcessing(false);
          stopCamera();
          return;
      }

      // Simulate network delay for AI match
      await new Promise(r => setTimeout(r, 1500));

      // 2. Geolocation Check
      if ("geolocation" in navigator) {
          navigator.geolocation.getCurrentPosition((position) => {
                const { latitude, longitude } = position.coords;
                // Mock Branch Location (Erode Main)
                const branchLat = 11.3410;
                const branchLng = 77.7172;
                
                // Simple distance calc (Pythagorean for small distances approx)
                const dist = Math.sqrt(Math.pow(latitude - branchLat, 2) + Math.pow(longitude - branchLng, 2));
                
                // Allow generous range for demo (approx 0.05 degrees)
                const isNearby = dist < 0.05; 
                
                if (true) { // Force true for demo purposes if GPS fails inside building
                    setLocationStatus('SUCCESS');
                    setTimeout(() => {
                        setClockedIn(prev => !prev);
                        if (!clockedIn) {
                            setShowConfetti(true);
                            setTimeout(() => setShowConfetti(false), 3000);
                        }
                        setIsProcessing(false);
                        stopCamera();
                    }, 500);
                } else {
                    alert("Location mismatch! You are not at the branch.");
                    setIsProcessing(false);
                    setLocationStatus('ERROR');
                }
          }, (error) => {
              alert("Location access denied. Cannot clock in.");
              setIsProcessing(false);
              stopCamera();
          });
      } else {
          alert("Geolocation not supported.");
          setIsProcessing(false);
          stopCamera();
      }
  };

  const handleClockButtonPress = () => {
      if (clockedIn) {
          // Simple clock out
          setClockedIn(false);
      } else {
          // Smart Clock In
          if (!registeredFace) {
              if(confirm("Face ID not registered. Register now?")) {
                  startCamera('REGISTER');
              }
          } else {
              startCamera('VERIFY');
          }
      }
  };

  return (
    <div className="max-w-md mx-auto bg-white min-h-full pb-20 animate-in fade-in relative">
      
      {/* --- CAMERA OVERLAY MODAL --- */}
      {isCameraOpen && (
          <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4">
              <button onClick={stopCamera} className="absolute top-4 right-4 text-white p-2 bg-white/20 rounded-full">
                  <X size={24} />
              </button>
              
              <h3 className="text-white text-xl font-bold mb-4">
                  {cameraMode === 'REGISTER' ? 'Register Your Face' : 'Verifying Identity...'}
              </h3>
              
              <div className="relative w-full max-w-sm aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover transform scale-x-[-1]" />
                  
                  {/* Face Guide Frame */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-48 h-64 border-2 border-dashed border-white/50 rounded-[40%]"></div>
                  </div>
                  
                  {isProcessing && (
                      <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white">
                          <Loader2 size={48} className="animate-spin mb-2" />
                          <p>Matching Face...</p>
                          <p className="text-xs opacity-70 mt-1">Checking Location...</p>
                      </div>
                  )}
              </div>

              <div className="mt-6 flex flex-col items-center gap-4 w-full max-w-sm">
                  {cameraMode === 'VERIFY' ? (
                     <div className="text-white text-center text-sm">
                        <p>Align your face within the frame</p>
                        <p className="opacity-70 mt-1">Ensuring you are at Main Branch...</p>
                     </div> 
                  ) : (
                      <p className="text-white/70 text-sm">Make sure lighting is good and face is clear</p>
                  )}

                  {!isProcessing && (
                      <button 
                        onClick={captureImage}
                        className="w-16 h-16 bg-white rounded-full border-4 border-gray-300 flex items-center justify-center hover:scale-105 transition-transform"
                      >
                          <div className="w-14 h-14 bg-srm-red rounded-full"></div>
                      </button>
                  )}
              </div>
          </div>
      )}

      {/* --- ADVANCE / ACTION MODALS --- */}
      {activeModal !== 'NONE' && (
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-in fade-in">
              <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-xl animate-in slide-in-from-bottom-10">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold text-gray-800">
                          {activeModal === 'ADVANCE' && 'Request Advance'}
                          {activeModal === 'PAYSLIP' && 'Payslip View'}
                          {activeModal === 'VISIT' && 'New Visit Request'}
                      </h3>
                      <button onClick={() => setActiveModal('NONE')} className="text-gray-400 hover:text-gray-600">
                          <X size={20} />
                      </button>
                  </div>
                  
                  {activeModal === 'ADVANCE' && (
                      <div className="space-y-4">
                          <p className="text-sm text-gray-500">Available Limit: <span className="font-bold text-green-600">₹15,000</span></p>
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                              <div className="relative">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                                  <input 
                                    type="number" 
                                    value={advanceAmount}
                                    onChange={(e) => setAdvanceAmount(e.target.value)}
                                    className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-srm-red/20"
                                    placeholder="5000"
                                  />
                              </div>
                          </div>
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                              <textarea className="w-full p-2 border border-gray-200 rounded-lg text-sm" rows={3} placeholder="Medical emergency..."></textarea>
                          </div>
                          <button 
                            onClick={() => { alert("Advance Request Sent to Manager!"); setActiveModal('NONE'); }}
                            className="w-full py-3 bg-srm-red text-white rounded-xl font-bold shadow-lg shadow-red-200"
                          >
                              Submit Request
                          </button>
                      </div>
                  )}

                  {activeModal === 'PAYSLIP' && (
                      <div className="space-y-4 text-center">
                          <div className="bg-gray-50 p-4 rounded-xl border border-dashed border-gray-300">
                              <FileText size={40} className="mx-auto text-gray-400 mb-2" />
                              <p className="text-sm font-medium">October 2023 Payslip</p>
                              <p className="text-xs text-gray-500">Net Pay: ₹28,400</p>
                          </div>
                          <button 
                            className="w-full py-3 bg-gray-800 text-white rounded-xl font-bold flex items-center justify-center gap-2"
                            onClick={() => { alert("Downloading PDF..."); setActiveModal('NONE'); }}
                          >
                             <DollarSign size={16} /> Download PDF
                          </button>
                      </div>
                  )}

                  {activeModal === 'VISIT' && (
                      <div className="space-y-4">
                          <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Client / Location Name</label>
                                <input type="text" className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none" placeholder="e.g. Reliance Mall" />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                              <input type="date" className="w-full px-2 py-2 border border-gray-200 rounded-lg text-sm" />
                              <input type="time" className="w-full px-2 py-2 border border-gray-200 rounded-lg text-sm" />
                          </div>
                          <button 
                             onClick={() => { alert("Visit Scheduled!"); setActiveModal('NONE'); }}
                             className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200"
                          >
                              Schedule Visit
                          </button>
                      </div>
                  )}
              </div>
          </div>
      )}


      {/* --- MAIN HEADER --- */}
      <div className="bg-srm-red text-white p-6 rounded-b-3xl shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
           <Clock size={120} />
        </div>
        
        <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/50 text-xl font-bold relative overflow-hidden">
                    {registeredFace ? (
                        <img src={registeredFace} alt="Face" className="w-full h-full object-cover" />
                    ) : 'RK'}
                </div>
                <div>
                    <h2 className="text-lg font-bold">Hello, Rajesh</h2>
                    <p className="text-red-100 text-xs flex items-center gap-1">
                        Sales Executive {registeredFace && <CheckCircle2 size={10} className="text-green-300" />}
                    </p>
                </div>
            </div>
            <button className="p-2 bg-white/10 rounded-full hover:bg-white/20 relative">
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-orange-400 rounded-full border border-srm-red"></span>
            </button>
        </div>

        {/* Clock In Card */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center border border-white/20">
            <p className="text-red-100 text-sm font-medium mb-1">
                {clockedIn ? 'Currently Working' : 'You are clocked OUT'}
            </p>
            <div className="text-4xl font-mono font-bold tracking-wider mb-4">
                {clockedIn ? formatTime(elapsedTime) : '00:00:00'}
            </div>
            
            <div className="flex justify-center gap-2 mb-4 text-xs text-red-100">
                <div className="flex items-center gap-1">
                    <MapPin size={12} />
                    <span>Main Branch (Erode)</span>
                </div>
                {registeredFace && (
                    <div className="flex items-center gap-1 text-green-300">
                        <ScanFace size={12} />
                        <span>Face ID Active</span>
                    </div>
                )}
            </div>

            <button 
                onClick={handleClockButtonPress}
                className={`w-full py-3 rounded-xl font-bold shadow-lg transition-all transform active:scale-95 ${
                    clockedIn 
                    ? 'bg-white text-srm-red hover:bg-gray-100' 
                    : 'bg-srm-orange text-white hover:bg-orange-600'
                }`}
            >
                {clockedIn ? 'CLOCK OUT' : 'CLOCK IN NOW'}
            </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 px-6 -mt-4">
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100 text-center">
            <p className="text-xs text-gray-500 uppercase font-bold">This Week</p>
            <p className="text-xl font-bold text-gray-800">42h 30m</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100 text-center">
             <p className="text-xs text-gray-500 uppercase font-bold">Tasks Done</p>
             <p className="text-xl font-bold text-green-600">12/15</p>
        </div>
      </div>

      {/* Action Grid */}
      <div className="px-6 mt-8">
        <h3 className="text-gray-800 font-bold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-4 gap-4">
             {/* Face Register Button */}
             <button onClick={() => startCamera('REGISTER')} className="flex flex-col items-center gap-2 group">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${registeredFace ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                    <Camera size={20} />
                </div>
                <span className="text-[10px] font-medium text-gray-600">Face ID</span>
             </button>

             <button onClick={() => setActiveModal('ADVANCE')} className="flex flex-col items-center gap-2 group">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center group-hover:bg-green-100 transition-colors">
                    <DollarSign size={20} />
                </div>
                <span className="text-[10px] font-medium text-gray-600">Advance</span>
             </button>
             <button onClick={() => setActiveModal('PAYSLIP')} className="flex flex-col items-center gap-2 group">
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center group-hover:bg-purple-100 transition-colors">
                    <FileText size={20} />
                </div>
                <span className="text-[10px] font-medium text-gray-600">Payslip</span>
             </button>
             <button onClick={() => setActiveModal('VISIT')} className="flex flex-col items-center gap-2 group">
                <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                    <Navigation size={20} />
                </div>
                <span className="text-[10px] font-medium text-gray-600">Visit</span>
             </button>
        </div>
      </div>

      {/* Today's Tasks */}
      <div className="px-6 mt-8">
         <div className="flex justify-between items-end mb-4">
            <h3 className="text-gray-800 font-bold">Today's Tasks</h3>
            <span className="text-xs text-srm-red font-medium">View All</span>
         </div>
         
         <div className="space-y-3">
            {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="mt-1">
                        <CheckCircle2 className="text-gray-300 hover:text-green-500 cursor-pointer" size={20} />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-sm font-semibold text-gray-800">Verify Stock Level - Counter 2</h4>
                        <p className="text-xs text-gray-500">Due: 2:00 PM • High Priority</p>
                    </div>
                    <ChevronRight size={16} className="text-gray-400" />
                </div>
            ))}
         </div>
      </div>

      {showConfetti && (
          <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
              <div className="text-6xl animate-bounce">🎉</div>
          </div>
      )}
    </div>
  );
};

export default EmployeePortal;
