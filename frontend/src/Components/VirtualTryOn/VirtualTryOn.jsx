
import React from 'react';
import CameraView from './CameraView';
import './VirtualTryOn.css';

const VirtualTryOn = () => {
    return (
        <div className="virtual-tryon-page">

            <h1>AI Virtual Try-On</h1>

            <p>
                Experience FashionMart clothing using your live camera.
            </p>

            <CameraView />

        </div>
    );
};

export default VirtualTryOn;