import React, { useState, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { io } from 'socket.io-client';
import { geminiIAfLUJO } from '../api/proyectos.api';

//const socket = io('http://localhost:3000');
const socket = io('https://parcial1backsw1.onrender.com');
function GeminiChat({ id_proyecto }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);



  const generateResponse = async () => {
    if (!input.trim()) return;

    try {
      setLoading(true);
     
    
      const result = await geminiIAfLUJO({ id: id_proyecto, mensaje: input.trim() });
      const jsonResponse = result.data;

      const text = 'PRUEBA';

      try {
        // ✅ Emitir nodos
        if (jsonResponse.nodos && Array.isArray(jsonResponse.nodos)) {
          jsonResponse.nodos.forEach((nodo) => {
            socket.emit('nodeCreated', nodo);
          });
        }

        // ✅ Emitir links
        if (jsonResponse.links && Array.isArray(jsonResponse.links)) {
          jsonResponse.links.forEach((link) => {
            socket.emit('LinkCreated', link);
          });
        }

        
      } catch {
        console.error('Error al procesar la respuesta JSON:', error);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Gemini Chat</h2>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Escribe tus requisitos..."
        style={{ width: '100%', height: '100px' }}
      />

      <button onClick={generateResponse} disabled={loading}>
        {loading ? 'Generando...' : 'Enviar'}
      </button>
    </div>
  );
}

export default GeminiChat;
