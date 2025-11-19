import { GoogleGenAI, Modality } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export async function generateEncouragement(character: string): Promise<string> {
  const ai = getClient();
  if (!ai) return "好棒！继续加油！";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Write a very short, encouraging phrase (max 10 words) in Chinese for a child who just learned to write the character "${character}". Be cute and enthusiastic.`,
    });
    return response.text || "太棒了！你真聪明！";
  } catch (error) {
    console.error("Error generating text:", error);
    return "好棒！继续加油！";
  }
}

export async function generateRewardImage(learnedCount: number): Promise<{ imageUrl: string; message: string }> {
  const ai = getClient();
  // Fallback if no API key
  if (!ai) {
    return {
      imageUrl: 'https://picsum.photos/500/500',
      message: '恭喜你！获得了小小书法家称号！'
    };
  }

  try {
    // 1. Generate Image
    // Using gemini-2.5-flash-image (Nano Banana) as per guidelines for general image generation if Imagen isn't specified or to save quota, 
    // but the prompt asks for High Quality reward. Let's try imagen-4.0-generate-001 first, if not, fallback logic is complex here so we stick to one.
    // Actually, standard prompt suggests 'imagen-4.0-generate-001' for HQ images.
    
    const imagePrompt = `A cute, colorful, 3D cartoon style golden trophy or certificate for a child, magical sparkles, confetti, bright colors, award for learning ${learnedCount} chinese characters.`;
    
    const imageResponse = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: imagePrompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '1:1',
      },
    });

    const base64ImageBytes = imageResponse.generatedImages?.[0]?.image?.imageBytes;
    let imageUrl = 'https://picsum.photos/500/500';
    
    if (base64ImageBytes) {
      imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
    }

    // 2. Generate Message
    const textResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Create a celebratory title for a child who just learned ${learnedCount} Chinese characters. Return ONLY the title string in Chinese. E.g. "书法小明星"`,
    });

    const message = textResponse.text?.trim() || "书法小天才";

    return { imageUrl, message };

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      imageUrl: 'https://picsum.photos/500/500', // Fallback
      message: '恭喜你！继续努力！'
    };
  }
}