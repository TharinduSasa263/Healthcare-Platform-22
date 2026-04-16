import React, { useEffect, useRef } from "react";

    const VideoConsultation = ({
      roomName = "telemedicine-demo-room",
      userName = "Patient Demo",
    }) => {
      const jitsiContainerRef = useRef(null);
      const jitsiApiRef = useRef(null);

      useEffect(() => {
      let api = null;

      const loadJitsi = () => {
        if (jitsiApiRef.current) return; // extra safety

        api = new window.JitsiMeetExternalAPI("meet.jit.si", {
          roomName,
          parentNode: jitsiContainerRef.current,
          width: "100%",
          height: 600,
          userInfo: {
            displayName: userName,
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
    }, [roomName]);

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <h2 className="text-xl font-semibold text-[#0f2d52] mb-3">
        Live Video Consultation
      </h2>

      <div
        ref={jitsiContainerRef}
        className="w-full rounded-lg overflow-hidden border"
      />
    </div>
  );
};

export default VideoConsultation;