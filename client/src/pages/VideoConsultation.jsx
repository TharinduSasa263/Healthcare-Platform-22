import React, { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const VideoConsultation = ({
  roomName = "telemedicine-demo-room",
  userName = "Patient Demo",
}) => {
  const jitsiContainerRef = useRef(null);
  const jitsiApiRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get appointment details from navigation state
  const state = location.state || {};
  const finalRoomName = state.roomName || roomName;
  const finalUserName = state.patientName || userName;
  const appointment = state.appointment;

  useEffect(() => {
    let api = null;

    const loadJitsi = () => {
      if (jitsiApiRef.current) return; // extra safety

      api = new window.JitsiMeetExternalAPI("meet.jit.si", {
        roomName: finalRoomName,
        parentNode: jitsiContainerRef.current,
        width: "100%",
        height: "calc(100vh - 200px)",
        userInfo: {
          displayName: finalUserName,
        },
        configOverwrite: {
          startWithAudioMuted: true,
          startWithVideoMuted: false,
          prejoinPageEnabled: false,
        },
        interfaceConfigOverwrite: {
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
        },
      });

      jitsiApiRef.current = api;
    };

    if (!window.JitsiMeetExternalAPI) {
      const script = document.createElement("script");
      script.src = "https://meet.jit.si/external_api.js";
      script.async = true;
      script.onload = loadJitsi;
      document.body.appendChild(script);
    } else {
      loadJitsi();
    }

    return () => {
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }
    };
  }, [finalRoomName, finalUserName]);

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Video Consultation</h1>
              {appointment && (
                <p className="text-slate-600 mt-2">
                  Consultation with <span className="font-semibold">{appointment.doctorName}</span>
                </p>
              )}
            </div>
            <button
              onClick={() => navigate('/patient-home')}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition"
            >
              End Call & Leave
            </button>
          </div>
        </div>

        {/* Video Container */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div ref={jitsiContainerRef} className="w-full" />
        </div>
      </div>
    </div>
  );
};

export default VideoConsultation;