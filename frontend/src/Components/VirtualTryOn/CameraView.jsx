
import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

import {
    FilesetResolver,
    PoseLandmarker
} from '@mediapipe/tasks-vision';

import './VirtualTryOn.css';
import AI_API_URL from '../aiConfig';

// ==========================================
// CONFIGURATION
// ==========================================



const WASM_URL =
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm';

const MODEL_URL =
    'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

const POSE_CONNECTIONS = [
    [11, 12],
    [11, 13], [13, 15],
    [12, 14], [14, 16],
    [11, 23], [12, 24],
    [23, 24],
    [23, 25], [25, 27],
    [24, 26], [26, 28]
];


// ==========================================
// CAMERA COMPONENT
// ==========================================

const CameraView = () => {

    const location = useLocation();

    // Selected product from ProductDisplay.jsx
    const product = location.state?.product;

    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    const landmarkerRef = useRef(null);
    const animationRef = useRef(null);
    const streamRef = useRef(null);

    const garmentImageRef = useRef(null);
    const garmentTransformRef = useRef(null);

    const [loading, setLoading] = useState(true);
    const [cameraReady, setCameraReady] = useState(false);

    const [extracting, setExtracting] = useState(true);
    const [garmentReady, setGarmentReady] = useState(false);

    const [error, setError] = useState('');
    const [garmentError, setGarmentError] = useState('');

    // ==========================================
    // AUTOMATIC GARMENT EXTRACTION
    // ==========================================

    useEffect(() => {

        let active = true;
        let objectUrl = null;

        const extractGarment = async () => {

            try {

                setExtracting(true);
                setGarmentReady(false);
                setGarmentError('');

                garmentImageRef.current = null;
                garmentTransformRef.current = null;

                if (!product?.image) {
                    throw new Error(
                        'Product image is missing. Please open Try On from a product page.'
                    );
                }

                // Send selected product image to FastAPI.
                const response = await fetch(
                    `${AI_API_URL}/virtual-tryon/extract`,
                    {
                        method: 'POST',

                        headers: {
                            'Content-Type': 'application/json'
                        },

                        body: JSON.stringify({
                            image_url: product.image,
                            garment_type: 'upper'
                        })
                    }
                );

                if (!response.ok) {

                    let message = 'Garment extraction failed.';

                    try {
                        const data = await response.json();
                        message = data.detail || message;
                    } catch {
                        // Keep default message.
                    }

                    throw new Error(message);
                }

                const contentType =
                    response.headers.get('content-type') || '';

                if (!contentType.includes('image/png')) {
                    throw new Error(
                        'AI engine did not return a PNG image.'
                    );
                }

                // Receive transparent PNG.
                const imageBlob = await response.blob();

                if (!active) return;

                objectUrl = URL.createObjectURL(imageBlob);

                const garmentImage = new Image();

                garmentImage.onload = () => {

                    if (!active) return;

                    garmentImageRef.current = garmentImage;

                    garmentTransformRef.current = null;

                    setGarmentReady(true);
                    setExtracting(false);

                    console.log(
                        'Virtual Try-On garment loaded:',
                        product.name
                    );
                };

                garmentImage.onerror = () => {

                    if (!active) return;

                    setGarmentError(
                        'Could not load extracted garment image.'
                    );

                    setExtracting(false);
                };

                garmentImage.src = objectUrl;

            } catch (err) {

                console.error(
                    'Garment extraction error:',
                    err
                );

                if (active) {

                    setGarmentError(err.message);
                    setExtracting(false);
                }
            }
        };

        extractGarment();

        return () => {

            active = false;

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };

    }, [product?.image, product?.name]);


    // ==========================================
    // DRAW GARMENT ON BODY
    // ==========================================

    const drawGarment = (ctx, landmarks, canvas) => {

        const image = garmentImageRef.current;

        if (
            !image ||
            !image.complete ||
            !image.naturalWidth
        ) {
            return;
        }

        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];

        const leftHip = landmarks[23];
        const rightHip = landmarks[24];

        const points = [
            leftShoulder,
            rightShoulder,
            leftHip,
            rightHip
        ];

        if (
            points.some(
                point =>
                    !point ||
                    (point.visibility ?? 1) < 0.5
            )
        ) {
            return;
        }

        // Convert landmarks to canvas coordinates.
        const ls = {
            x: leftShoulder.x * canvas.width,
            y: leftShoulder.y * canvas.height
        };

        const rs = {
            x: rightShoulder.x * canvas.width,
            y: rightShoulder.y * canvas.height
        };

        const lh = {
            x: leftHip.x * canvas.width,
            y: leftHip.y * canvas.height
        };

        const rh = {
            x: rightHip.x * canvas.width,
            y: rightHip.y * canvas.height
        };

        // Screen-left and screen-right shoulders.
        const screenLeft = ls.x < rs.x ? ls : rs;
        const screenRight = ls.x < rs.x ? rs : ls;

        // Shoulder center.
        const shoulderCenterX =
            (screenLeft.x + screenRight.x) / 2;

        const shoulderCenterY =
            (screenLeft.y + screenRight.y) / 2;

        // Hip center.
        const hipCenterX = (lh.x + rh.x) / 2;
        const hipCenterY = (lh.y + rh.y) / 2;

        // Shoulder width.
        const shoulderWidth = Math.hypot(
            screenRight.x - screenLeft.x,
            screenRight.y - screenLeft.y
        );

        // Torso length.
        const torsoLength = Math.hypot(
            hipCenterX - shoulderCenterX,
            hipCenterY - shoulderCenterY
        );

        if (
            shoulderWidth < 20 ||
            torsoLength < 20
        ) {
            return;
        }

        // Shoulder rotation.
        const angle = Math.atan2(
            screenRight.y - screenLeft.y,
            screenRight.x - screenLeft.x
        );

        const current = {
            x: shoulderCenterX,
            y: shoulderCenterY,
            width: shoulderWidth,
            height: torsoLength,
            angle
        };

        // Smooth garment movement.
        const previous = garmentTransformRef.current;

        const smoothing = 0.35;

        let transform;

        if (!previous) {

            transform = current;

        } else {

            const angleDifference = Math.atan2(
                Math.sin(current.angle - previous.angle),
                Math.cos(current.angle - previous.angle)
            );

            transform = {

                x: previous.x +
                    (current.x - previous.x) * smoothing,

                y: previous.y +
                    (current.y - previous.y) * smoothing,

                width: previous.width +
                    (current.width - previous.width) * smoothing,

                height: previous.height +
                    (current.height - previous.height) * smoothing,

                angle: previous.angle +
                    angleDifference * smoothing
            };
        }

        garmentTransformRef.current = transform;

        // Garment dimensions.
        // Initial calibration based on your existing PNG alignment.

        const garmentWidth =
            transform.width * 1.35;

        const garmentHeight =
            transform.height * 1.40;

        const collarOffset =
            transform.width * 0.12;

        ctx.save();

        ctx.translate(
            transform.x,
            transform.y
        );

        ctx.rotate(transform.angle);

        ctx.globalAlpha = 0.96;

        ctx.drawImage(
            image,
            -garmentWidth / 2,
            -collarOffset,
            garmentWidth,
            garmentHeight
        );

        ctx.restore();
    };


    // ==========================================
    // CAMERA AND MEDIAPIPE INITIALIZATION
    // ==========================================

    useEffect(() => {

        let active = true;

        const startCamera = async () => {

            try {

                setLoading(true);
                setError('');

                const vision =
                    await FilesetResolver.forVisionTasks(
                        WASM_URL
                    );

                if (!active) return;

                const landmarker =
                    await PoseLandmarker.createFromOptions(
                        vision,
                        {
                            baseOptions: {
                                modelAssetPath: MODEL_URL,
                                delegate: 'CPU'
                            },

                            runningMode: 'VIDEO',

                            numPoses: 1,

                            minPoseDetectionConfidence: 0.5,
                            minPosePresenceConfidence: 0.5,
                            minTrackingConfidence: 0.5
                        }
                    );

                if (!active) {
                    landmarker.close();
                    return;
                }

                landmarkerRef.current = landmarker;

                // Start webcam.
                const stream =
                    await navigator.mediaDevices.getUserMedia({
                        audio: false,

                        video: {
                            facingMode: 'user',
                            width: { ideal: 1280 },
                            height: { ideal: 720 }
                        }
                    });

                if (!active) {

                    stream.getTracks().forEach(
                        track => track.stop()
                    );

                    return;
                }

                streamRef.current = stream;

                const video = videoRef.current;

                video.srcObject = stream;

                await video.play();

                if (!active) return;

                setCameraReady(true);
                setLoading(false);

                const canvas = canvasRef.current;
                const ctx = canvas.getContext('2d');

                // Continuous pose detection.
                const detectPose = () => {

                    if (
                        !active ||
                        !video ||
                        !canvas ||
                        !landmarkerRef.current
                    ) {
                        return;
                    }

                    if (
                        video.readyState >= 2 &&
                        video.videoWidth > 0
                    ) {

                        if (
                            canvas.width !== video.videoWidth ||
                            canvas.height !== video.videoHeight
                        ) {

                            canvas.width = video.videoWidth;
                            canvas.height = video.videoHeight;
                        }

                        const results =
                            landmarkerRef.current.detectForVideo(
                                video,
                                performance.now()
                            );

                        ctx.clearRect(
                            0,
                            0,
                            canvas.width,
                            canvas.height
                        );

                        if (
                            results.landmarks &&
                            results.landmarks.length > 0
                        ) {

                            const landmarks =
                                results.landmarks[0];

                            // Body tracking lines.
                            ctx.strokeStyle =
                                'rgba(0, 229, 255, 0.65)';

                            ctx.lineWidth = Math.max(
                                2,
                                canvas.width / 500
                            );

                            POSE_CONNECTIONS.forEach(
                                ([start, end]) => {

                                    const a = landmarks[start];
                                    const b = landmarks[end];

                                    if (!a || !b) return;

                                    if (
                                        (a.visibility ?? 1) < 0.5 ||
                                        (b.visibility ?? 1) < 0.5
                                    ) {
                                        return;
                                    }

                                    ctx.beginPath();

                                    ctx.moveTo(
                                        a.x * canvas.width,
                                        a.y * canvas.height
                                    );

                                    ctx.lineTo(
                                        b.x * canvas.width,
                                        b.y * canvas.height
                                    );

                                    ctx.stroke();
                                }
                            );

                            // Draw automatically extracted garment.
                            if (garmentImageRef.current) {

                                drawGarment(
                                    ctx,
                                    landmarks,
                                    canvas
                                );
                            }

                        } else {

                            garmentTransformRef.current = null;
                        }
                    }

                    animationRef.current =
                        requestAnimationFrame(detectPose);
                };

                detectPose();

            } catch (err) {

                console.error(
                    'Virtual Try-On camera error:',
                    err
                );

                if (active) {

                    setError(
                        err.name === 'NotAllowedError'
                            ? 'Camera permission denied. Please allow camera access.'
                            : err.name === 'NotFoundError'
                                ? 'No camera was detected on this device.'
                                : `Could not start camera: ${err.message}`
                    );

                    setLoading(false);
                }
            }
        };

        startCamera();

        return () => {

            active = false;

            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }

            if (streamRef.current) {

                streamRef.current.getTracks().forEach(
                    track => track.stop()
                );

                streamRef.current = null;
            }

            if (landmarkerRef.current) {

                landmarkerRef.current.close();

                landmarkerRef.current = null;
            }
        };

    }, []);


    // ==========================================
    // UI
    // ==========================================

    return (

        <div className="virtual-camera-container">

            {product && (
                <div className="tryon-product-info">
                    <h3>{product.name}</h3>

                    <p>
                        ₹{product.new_price}
                    </p>
                </div>
            )}

            {loading && (
                <div className="camera-status">
                    Initializing camera and body tracking...
                </div>
            )}

            {extracting && (
                <div className="camera-status">
                    Extracting your selected outfit using AI...
                </div>
            )}

            {garmentReady && (
                <div className="camera-status">
                    Your selected outfit is ready for Virtual Try-On.
                </div>
            )}

            {error && (
                <div className="camera-error">
                    {error}
                </div>
            )}

            {garmentError && (
                <div className="camera-error">
                    {garmentError}
                </div>
            )}

            <div className="camera-stage">

                <video
                    ref={videoRef}
                    className="virtual-camera-video"
                    autoPlay
                    muted
                    playsInline
                />

                <canvas
                    ref={canvasRef}
                    className="virtual-camera-canvas"
                />

                {cameraReady && (
                    <div className="tracking-status">
                        <span className="tracking-dot"></span>

                        Body tracking active
                    </div>
                )}

            </div>

        </div>
    );
};

export default CameraView;
