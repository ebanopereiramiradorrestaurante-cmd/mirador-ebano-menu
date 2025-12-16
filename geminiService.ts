import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION, RESTAURANT_MENU } from '../constants';

// Validación de seguridad para la API Key
const apiKey = process.env.API_KEY;

// Inicialización condicional para evitar caídas si la key no está configurada aún
const ai = apiKey ? new GoogleGenAI({ apiKey: apiKey }) : null;

export const generateConciergeResponse = async (
  userMessage: string,
  history: { role: string; text: string }[]
): Promise<string> => {
  
  // 1. Verificación de Seguridad
  if (!ai || !apiKey) {
    console.error("Falta la API_KEY en la configuración de Vercel.");
    return "¡Hola! Estoy en proceso de activación. Por favor avisa al administrador que configure mi 'Llave Maestra' (API_KEY) en el sistema.";
  }

  try {
    // Usamos el modelo más rápido y eficiente disponible para chat
    const model = 'gemini-2.5-flash';

    // 2. Formateo de Precios para mejor comprensión de la IA
    const menuContext = RESTAURANT_MENU.map(item => {
      const priceFormatted = item.price.toLocaleString('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      });
      return `- ${item.name} (${item.category}): ${item.description} | Precio: ${priceFormatted}`;
    }).join('\n');

    // 3. Construcción del Prompt Blindado
    const fullInstruction = `
      ${SYSTEM_INSTRUCTION}

      *** BASE DE DATOS MAESTRA DEL MENÚ (Actualizada) ***
      Usa EXCLUSIVAMENTE esta información. No inventes platos ni precios.
      
      INVENTARIO:
      ${menuContext}
    `;

    // 4. Contexto de la conversación
    // Mapeamos roles: 'user' -> 'Cliente', 'model' -> 'EVA'
    const conversationContext = history.map(msg => 
      `${msg.role === 'user' ? 'Cliente' : 'EVA'}: ${msg.text}`
    ).join('\n');
    
    const finalPrompt = `
      ${fullInstruction}
      
      HISTORIAL DE CHAT:
      ${conversationContext}
      
      Cliente: ${userMessage}
      EVA (Responde breve, persuasiva y útil):
    `;

    // 5. Llamada a la API
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: finalPrompt,
    });

    // 6. Validación de respuesta
    if (!response || !response.text) {
        throw new Error("Respuesta vacía de Gemini");
    }

    return response.text;

  } catch (error) {
    console.error("Error generating response:", error);
    // Mensaje de fallback elegante
    return "Lo siento, hubo una pequeña interferencia en la señal del mirador. ¿Podrías repetirme eso?";
  }
};