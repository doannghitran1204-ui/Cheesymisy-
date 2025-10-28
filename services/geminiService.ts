// Fix: GetVideosOperationRequest and GenerateVideosRequest are not exported from @google/genai.
import { GoogleGenAI, Modality, GenerateVideosOperation } from "@google/genai";

const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const generateImage = async (prompt: string, aspectRatio: '1:1' | '3:4' | '4:3' | '9:16' | '16:9') => {
  const ai = getAiClient();
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/jpeg',
      aspectRatio: aspectRatio,
    },
  });
  return response.generatedImages[0].image.imageBytes; // Returns base64 string
};

export const combineImages = async (images: {base64: string, mimeType: string}[], prompt: string) => {
  const ai = getAiClient();
  const imageParts = images.map(img => ({
    inlineData: {
      data: img.base64,
      mimeType: img.mimeType,
    },
  }));
  const textPart = { text: prompt };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [...imageParts, textPart],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return part.inlineData.data;
    }
  }
  throw new Error("No image found in response");
};


export const editImage = async (base64ImageData: string, mimeType: string, prompt: string) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64ImageData,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });
  
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return part.inlineData.data; // Return base64 string
    }
  }
  throw new Error("No image found in response");
};

export const removeBackground = async (base64ImageData: string, mimeType: string) => {
  return await editImage(base64ImageData, mimeType, "Remove the background. The new background should be transparent.");
};

export const restorePhoto = async (base64ImageData: string, mimeType: string) => {
  return await editImage(base64ImageData, mimeType, "Restore this old photo. Fix any scratches, improve the colors, sharpen the details, and remove any compression artifacts. The output should be a high-quality, restored version of the image.");
};

// Fix: GenerateVideosRequest is not an exported type. Use `any` for the request parameter.
export const generateVideo = async (request: any): Promise<string> => {
  const ai = getAiClient();
  let operation: GenerateVideosOperation = await ai.models.generateVideos(request);
  
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    // Fix: GetVideosOperationRequest is not an exported type. Pass the operation object directly.
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  if (operation.error) {
    throw new Error(`Video generation failed: ${operation.error.message}`);
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) {
    throw new Error("Video URI not found in response.");
  }
  
  const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!videoResponse.ok) {
    throw new Error(`Failed to download video: ${videoResponse.statusText}`);
  }
  const videoBlob = await videoResponse.blob();
  return await blobToBase64(videoBlob);
};