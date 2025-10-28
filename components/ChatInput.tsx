import React, { useCallback } from 'react';
import type { ImageFile } from '../types';

interface ImageUploadProps {
  onUpload: (files: ImageFile[]) => void;
  multiple?: boolean;
  message?: string;
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};

const ImageUpload: React.FC<ImageUploadProps> = ({ onUpload, multiple = false, message = "Click to upload or drag & drop" }) => {
  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      try {
        const filePromises = Array.from(files).map(async (file) => {
          const base64 = await fileToBase64(file);
          return { base64, mimeType: file.type, name: file.name };
        });
        const uploadedFiles = await Promise.all(filePromises);
        onUpload(uploadedFiles);
      } catch (error) {
        console.error("Error converting files to base64", error);
      }
    }
  }, [onUpload]);

  return (
    <div className="border-2 border-dashed border-gray-600 rounded-lg p-12 text-center transition-colors hover:border-primary">
      <label htmlFor="file-upload" className="cursor-pointer w-full flex flex-col items-center">
        <div className="text-4xl mb-4">🖼️</div>
        <h3 className="text-lg font-semibold text-text-primary">{message}</h3>
        <p className="text-text-secondary text-sm">PNG, JPG, or WEBP</p>
        <input 
          id="file-upload" 
          name="file-upload" 
          type="file" 
          className="sr-only" 
          accept="image/png, image/jpeg, image/webp"
          multiple={multiple}
          onChange={handleFileChange} 
        />
      </label>
    </div>
  );
};

export default ImageUpload;