import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function editImageWithAI(
  base64Image: string,
  instruction: string,
  mimeType: string = "image/jpeg"
) {
  // Use the image editing model
  const modelName = "gemini-2.5-flash-image";

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(",")[1] || base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: instruction,
          },
        ],
      },
    });

    if (!response.candidates?.[0]?.content?.parts) {
      throw new Error("No response from AI");
    }

    // Find the image part in the response
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("AI did not return an image. It might have returned text instead.");
  } catch (error) {
    console.error("Gemini Image Editing Error:", error);
    throw error;
  }
}
