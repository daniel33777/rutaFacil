import "dotenv/config";
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT, buildUserMessage } from "./prompt.js";

const INTERESES_VALIDOS = ["cultura", "gastronomía", "naturaleza", "playa", "vida nocturna", "aventura"];

const app = express();
app.use(cors({ origin: "http://localhost:4200" }));
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
// Comprueba en Google AI Studio qué modelos ofrece la capa gratuita y ajusta GEMINI_MODEL en el .env
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

// Devuelve un mensaje de error si los datos no son válidos, o null si todo está bien.
function validar(body) {
  const { destino, dias, presupuesto, intereses } = body ?? {};
  if (typeof destino !== "string" || destino.trim().length < 2 || destino.trim().length > 80) {
    return "El destino debe tener entre 2 y 80 caracteres.";
  }
  if (!Number.isInteger(dias) || dias < 1 || dias > 7) {
    return "El número de días debe ser un entero entre 1 y 7.";
  }
  if (typeof presupuesto !== "number" || !Number.isFinite(presupuesto) || presupuesto < 50 || presupuesto > 100000) {
    return "El presupuesto debe ser un número mayor o igual que 50.";
  }
  if (!Array.isArray(intereses) || intereses.length === 0 || !intereses.every((i) => INTERESES_VALIDOS.includes(i))) {
    return "Selecciona al menos un interés válido.";
  }
  return null;
}

app.post("/api/itinerario", async (req, res) => {
  const error = validar(req.body);
  if (error) return res.status(400).json({ error });

  const { destino, dias, presupuesto, intereses } = req.body;

  try {
    const respuesta = await ai.models.generateContent({
      model: MODEL,
      contents: buildUserMessage({ destino: destino.trim(), dias, presupuesto, intereses }),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
      },
    });

    const texto = respuesta.text ?? "";
    const limpio = texto.replace(/```json|```/g, "").trim();

    let itinerario;
    try {
      itinerario = JSON.parse(limpio);
    } catch {
      return res.status(500).json({ error: "La IA devolvió una respuesta con formato no válido. Inténtalo de nuevo." });
    }
    res.json(itinerario);
  } catch (err) {
    console.error("Error al llamar a la IA:", err.message);
    res.status(500).json({ error: "No se pudo generar el itinerario. Inténtalo de nuevo más tarde." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor RutaFácil en http://localhost:${PORT}`));