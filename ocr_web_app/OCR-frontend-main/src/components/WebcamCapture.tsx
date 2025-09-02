import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import '../App.css';

interface WebcamCaptureProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

const WebcamCapture: React.FC<WebcamCaptureProps> = ({ onCapture, onClose }) => {
  const webcamRef = useRef<Webcam | null>(null);
  const [isWebcamReady, setIsWebcamReady] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

useEffect(() => {
    // We declare a local variable to hold the MediaStream
    let stream: MediaStream | null = null;
    
    // The promise-based code now gets the media stream
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((mediaStream) => {
        // We capture the stream in our local variable
        stream = mediaStream;
        setIsWebcamReady(true);
      })
      .catch((err) => {
        console.error("Error accessing webcam:", err);
        setIsWebcamReady(false);
      });

    // The cleanup function now uses our local 'stream' variable
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const capturePhoto = () => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setCapturedImage(imageSrc);
      }
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
  };

  const confirmPhoto = () => {
    if (capturedImage) {
      fetch(capturedImage)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], 'prescription.png', { type: 'image/png' });
          onCapture(file);
        });
    }
  };

  return (
    <div className="webcam-capture-container">
      <h2 className="form-title">Take a Photo of the Prescription</h2>
      {capturedImage ? (
        <>
          <img src={capturedImage} alt="Captured Prescription" className="webcam-preview-image" />
          <div className="webcam-controls">
            <button onClick={retakePhoto} className="secondary-button">Retake Photo</button>
            <button onClick={confirmPhoto} className="primary-button">Confirm & Continue</button>
          </div>
        </>
      ) : isWebcamReady ? (
        <>
          <div className="webcam-video-wrapper">
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/png"
              className="webcam-video"
              videoConstraints={{
                width: 1280,
                height: 720,
                facingMode: "environment"
              }}
            />
          </div>
          <div className="webcam-controls">
            <button onClick={capturePhoto} className="capture-button">Take Photo</button>
            <button onClick={onClose} className="cancel-button">Cancel</button>
          </div>
        </>
      ) : (
        <div className="webcam-loading">
          <p>Please allow camera access and make sure it is not in use.</p>
          <button onClick={onClose} className="cancel-button">Cancel</button>
        </div>
      )}
    </div>
  );
};

export default WebcamCapture;