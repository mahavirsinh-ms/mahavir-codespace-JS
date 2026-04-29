import React, { useEffect, useRef } from 'react';
import io from 'socket.io-client';

const Whiteboard = () => {
  const canvasRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let drawing = false;

    socketRef.current = io('/');

    socketRef.current.on('draw', (data) => {
      ctx.beginPath();
      ctx.moveTo(data.startX, data.startY);
      ctx.lineTo(data.endX, data.endY);
      ctx.stroke();
    });

    const startDrawing = (e) => {
      drawing = true;
      ctx.beginPath();
      ctx.moveTo(e.offsetX, e.offsetY);
    };

    const draw = (e) => {
      if (!drawing) return;
      ctx.lineTo(e.offsetX, e.offsetY);
      ctx.stroke();
      socketRef.current.emit('draw', {
        startX: e.offsetX - (e.movementX || 0),
        startY: e.offsetY - (e.movementY || 0),
        endX: e.offsetX,
        endY: e.offsetY
      });
    };

    const stopDrawing = () => {
      drawing = false;
    };

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000000';

    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseout', stopDrawing);
      socketRef.current.disconnect();
    };
  }, []);

  return (
    <div>
      <canvas ref={canvasRef} width={800} height={600} style={{ border: '1px solid #ccc' }} />
    </div>
  );
};

export default Whiteboard;