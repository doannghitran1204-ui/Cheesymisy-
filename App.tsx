import React, { useState, useCallback, useEffect } from 'react';
import Sidebar from './components/ChatMessage'; // Repurposed to be Sidebar
import ImageUpload from './components/ChatInput'; // Repurposed to be ImageUpload
import { editImage, removeBackground, generateVideo, generateImage, combineImages, restorePhoto } from './services/geminiService';
import type { Tool, ImageFile } from './types';
// Fix: GenerateVideosRequest is not an exported member of @google/genai.
// import type { GenerateVideosRequest } from '@google/genai';

// --- Components defined within App.tsx to avoid creating new files ---

const LoadingSpinner: React.FC<{ message: string }> = ({ message }) => (
  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-20 rounded-lg">
    <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-primary"></div>
    <p className="mt-4 text-white">{message}</p>
  </div>
);

const DownloadButton: React.FC<{ base64Data: string; mimeType: string; filename: string }> = ({ base64Data, mimeType, filename }) => {
  const href = `data:${mimeType};base64,${base64Data}`;
  return (
    <a href={href} download={filename} className="absolute bottom-4 right-4 bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-primary-hover transition-colors z-10 flex items-center gap-2 shadow-lg">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
      Save
    </a>
  );
};

// Component: ImageGenerator
const ImageGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState<'1:1' | '3:4' | '4:3' | '9:16' | '16:9'>('1:1');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

    const handleSubmit = useCallback(async () => {
        if (!prompt.trim()) {
            setError('Please enter a prompt to generate an image.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const resultBase64 = await generateImage(prompt, aspectRatio);
            setResult(resultBase64);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [prompt, aspectRatio]);
    
    return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
            <div className="w-full max-w-5xl">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold">Generate Image with AI</h2>
                    <p className="text-text-secondary">Describe the image you want to create.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-surface p-6 rounded-lg shadow-lg flex flex-col gap-6">
                        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g., A majestic lion roaring on a mountain top at sunrise, cinematic lighting" className="w-full p-3 bg-background border border-yellow-300 rounded-md focus:ring-2 focus:ring-primary focus:outline-none h-48 resize-none" disabled={isLoading} />
                        <div>
                          <label className="block mb-2 text-sm font-medium text-text-secondary">Aspect Ratio</label>
                          <div className="grid grid-cols-5 gap-2">
                              {(['1:1', '16:9', '9:16', '4:3', '3:4'] as const).map(r => (<button key={r} onClick={() => setAspectRatio(r)} disabled={isLoading} className={`p-2 rounded-md border-2 transition-colors text-sm ${aspectRatio === r ? 'border-primary bg-primary/20' : 'border-yellow-300 hover:border-primary'}`}>{r}</button>))}
                          </div>
                        </div>
                        <button onClick={handleSubmit} disabled={isLoading || !prompt.trim()} className="w-full p-3 bg-primary text-white font-bold rounded-md hover:bg-primary-hover disabled:bg-gray-500 text-lg">Generate</button>
                        {error && <p className="text-red-500 text-center">{error}</p>}
                    </div>
                    <div className="bg-surface p-6 rounded-lg shadow-lg flex items-center justify-center min-h-[400px] relative">
                         {isLoading && <LoadingSpinner message="AI is creating your vision..." />}
                        {result ? (<>
                          <img src={`data:image/jpeg;base64,${result}`} alt="Generated content" className="w-full h-full object-contain rounded-lg"/>
                          <DownloadButton base64Data={result} mimeType="image/jpeg" filename="cheesymisy-generated.jpg" />
                        </>) : (<div className="text-center text-text-secondary"><div className="text-5xl mb-4">💡</div><p>Your generated image will appear here.</p></div>)}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Component: ArtGenerator
const ArtGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [style, setStyle] = useState('Oil Painting');
    const [aspectRatio, setAspectRatio] = useState<'1:1' | '3:4' | '4:3' | '9:16' | '16:9'>('1:1');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);
    const artStyles = ['Oil Painting', 'Watercolor', 'Cartoon', 'Pixel Art', 'Sketch', '3D Render', 'Cyberpunk'];


    const handleSubmit = useCallback(async () => {
        if (!prompt.trim()) {
            setError('Please enter a prompt to generate art.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const fullPrompt = `A ${style} of ${prompt}`;
            const resultBase64 = await generateImage(fullPrompt, aspectRatio);
            setResult(resultBase64);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [prompt, style, aspectRatio]);
    
    return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
            <div className="w-full max-w-5xl">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold">Create Art with AI</h2>
                    <p className="text-text-secondary">Describe your vision and choose a style.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-surface p-6 rounded-lg shadow-lg flex flex-col gap-4">
                        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g., a serene cherry blossom village by a river" className="w-full p-3 bg-background border border-yellow-300 rounded-md focus:ring-2 focus:ring-primary focus:outline-none h-32 resize-none" disabled={isLoading} />
                        <div>
                          <label className="block mb-2 text-sm font-medium text-text-secondary">Art Style</label>
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                              {artStyles.map(s => (<button key={s} onClick={() => setStyle(s)} disabled={isLoading} className={`p-2 rounded-md border-2 transition-colors text-xs sm:text-sm ${style === s ? 'border-primary bg-primary/20' : 'border-yellow-300 hover:border-primary'}`}>{s}</button>))}
                          </div>
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-text-secondary">Aspect Ratio</label>
                          <div className="grid grid-cols-5 gap-2">
                              {(['1:1', '16:9', '9:16', '4:3', '3:4'] as const).map(r => (<button key={r} onClick={() => setAspectRatio(r)} disabled={isLoading} className={`p-2 rounded-md border-2 transition-colors text-sm ${aspectRatio === r ? 'border-primary bg-primary/20' : 'border-yellow-300 hover:border-primary'}`}>{r}</button>))}
                          </div>
                        </div>
                        <button onClick={handleSubmit} disabled={isLoading || !prompt.trim()} className="w-full p-3 bg-primary text-white font-bold rounded-md hover:bg-primary-hover disabled:bg-gray-500 text-lg">Create Art</button>
                        {error && <p className="text-red-500 text-center">{error}</p>}
                    </div>
                    <div className="bg-surface p-6 rounded-lg shadow-lg flex items-center justify-center min-h-[400px] relative">
                         {isLoading && <LoadingSpinner message="The AI is painting..." />}
                        {result ? (<>
                          <img src={`data:image/jpeg;base64,${result}`} alt="Generated art" className="w-full h-full object-contain rounded-lg"/>
                          <DownloadButton base64Data={result} mimeType="image/jpeg" filename="cheesymisy-art.jpg" />
                        </>) : (<div className="text-center text-text-secondary"><div className="text-5xl mb-4">🎨</div><p>Your generated art will appear here.</p></div>)}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Component: ImageCombiner
const ImageCombiner: React.FC = () => {
  const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const handleImageUpload = (files: ImageFile[]) => {
    setImageFiles(files);
    setError(null);
  };
  
  const handleSubmit = useCallback(async () => {
    if (imageFiles.length < 2) {
      setError('Please upload at least two images to combine.');
      return;
    }
    if (!prompt.trim()) {
      setError('Please enter a prompt to describe how to combine the images.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const resultBase64 = await combineImages(imageFiles, prompt);
      setResult(resultBase64);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFiles, prompt]);

  return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
          <div className="w-full max-w-5xl">
              <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold">Combine Images with AI</h2>
                  <p className="text-text-secondary">Upload multiple images and tell the AI how to merge them.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-surface p-6 rounded-lg shadow-lg flex flex-col gap-4">
                      <ImageUpload onUpload={handleImageUpload} multiple message="Upload 2 or more images"/>
                      {imageFiles.length > 0 && (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                           {imageFiles.map((file, index) => <img key={index} src={`data:${file.mimeType};base64,${file.base64}`} alt={`Upload ${index+1}`} className="rounded w-full h-20 object-cover"/>)}
                        </div>
                      )}
                      <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g., Place the person from image 1 into the landscape of image 2" className="w-full p-3 bg-background border border-yellow-300 rounded-md focus:ring-2 focus:ring-primary focus:outline-none h-24 resize-none" disabled={isLoading} />
                      <button onClick={handleSubmit} disabled={isLoading || !prompt.trim() || imageFiles.length < 2} className="w-full p-3 bg-primary text-white font-bold rounded-md hover:bg-primary-hover disabled:bg-gray-500">Combine</button>
                      {error && <p className="text-red-500 text-center">{error}</p>}
                  </div>
                  <div className="bg-surface p-6 rounded-lg shadow-lg flex items-center justify-center min-h-[400px] relative">
                      {isLoading && <LoadingSpinner message="Combining your images..." />}
                      {result ? (<>
                        <img src={`data:image/jpeg;base64,${result}`} alt="Combined result" className="w-full h-full object-contain rounded-lg"/>
                        <DownloadButton base64Data={result} mimeType="image/jpeg" filename="cheesymisy-combined.jpg" />
                      </>) : (<div className="text-center text-text-secondary"><div className="text-5xl mb-4">🧩</div><p>Your combined image will appear here.</p></div>)}
                  </div>
              </div>
          </div>
      </div>
  );
};

// Component: ImageEditor (now handles Edit, Remove BG, Restore)
const ImageEditor: React.FC<{ tool: 'EDIT_IMAGE' | 'REMOVE_BACKGROUND' | 'RESTORE_PHOTO' }> = ({ tool }) => {
  const [imageFile, setImageFile] = useState<ImageFile | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (files: ImageFile[]) => {
    if (files.length > 0) {
      setImageFile(files[0]);
      setError(null);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!imageFile) return;

    setIsLoading(true);
    setError(null);
    try {
      let resultBase64: string;
      if (tool === 'EDIT_IMAGE') {
        if (!prompt.trim()) {
          setError('Please enter a prompt to edit the image.');
          setIsLoading(false);
          return;
        }
        resultBase64 = await editImage(imageFile.base64, imageFile.mimeType, prompt);
      } else if (tool === 'REMOVE_BACKGROUND') {
        resultBase64 = await removeBackground(imageFile.base64, imageFile.mimeType);
      } else { // RESTORE_PHOTO
        resultBase64 = await restorePhoto(imageFile.base64, imageFile.mimeType);
      }
      setImageFile(prev => prev ? { ...prev, base64: resultBase64 } : null);
      setPrompt('');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, prompt, tool]);
  
  const config = {
    'EDIT_IMAGE': { title: 'Edit Image with AI', description: 'Upload an image and describe the changes you want to make.', buttonText: 'Apply Edit', loadingMsg: 'AI is perfecting your image...' },
    'REMOVE_BACKGROUND': { title: 'Remove Background', description: 'Upload an image to automatically remove its background.', buttonText: 'Remove Background', loadingMsg: 'Removing background...' },
    'RESTORE_PHOTO': { title: 'Restore Photo', description: 'Upload an old or damaged photo to restore it with AI.', buttonText: 'Restore Photo', loadingMsg: 'Restoring your photo...' }
  }[tool];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
      <div className="w-full max-w-2xl text-center">
        <h2 className="text-3xl font-bold mb-2">{config.title}</h2>
        <p className="text-text-secondary mb-8">{config.description}</p>

        <div className="bg-surface p-6 rounded-lg shadow-lg relative">
          {isLoading && <LoadingSpinner message={config.loadingMsg} />}
          {!imageFile ? <ImageUpload onUpload={handleImageUpload} /> : (
            <div className="flex flex-col gap-6">
              <div className="relative">
                <img src={`data:${imageFile.mimeType};base64,${imageFile.base64}`} alt="Uploaded content" className="rounded-lg max-h-[50vh] mx-auto" style={{ backgroundImage: tool === 'REMOVE_BACKGROUND' ? `linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)` : 'none', backgroundSize: '20px 20px', backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px' }} />
                <button onClick={() => setImageFile(null)} className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-colors z-10">&times;</button>
                 <DownloadButton base64Data={imageFile.base64} mimeType={imageFile.mimeType} filename={`cheesymisy-${tool.toLowerCase()}-${imageFile.name}`} />
              </div>
              {tool === 'EDIT_IMAGE' && (<input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g., add a party hat" className="w-full p-3 bg-background border border-yellow-300 rounded-md focus:ring-2 focus:ring-primary focus:outline-none" disabled={isLoading} />)}
              <button onClick={handleSubmit} disabled={isLoading || (tool === 'EDIT_IMAGE' && !prompt.trim())} className="w-full p-3 bg-primary text-white font-bold rounded-md hover:bg-primary-hover disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors">{config.buttonText}</button>
            </div>
          )}
        </div>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>
    </div>
  );
};

// Component: VideoGenerator
const VideoGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [imageFile, setImageFile] = useState<ImageFile | null>(null);
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [videoResult, setVideoResult] = useState<string | null>(null);
    const [isKeySelected, setIsKeySelected] = useState(false);

    useEffect(() => {
        const checkKey = async () => {
            if (window.aistudio) {
                const hasKey = await window.aistudio.hasSelectedApiKey();
                setIsKeySelected(hasKey);
            }
        };
        checkKey();
    }, []);
    
    const handleImageUpload = (files: ImageFile[]) => {
      if (files.length > 0) setImageFile(files[0]);
    };

    const handleSelectKey = async () => {
        if (window.aistudio) {
          await window.aistudio.openSelectKey();
          setIsKeySelected(true);
        }
    };
    
    const handleSubmit = useCallback(async () => {
        if (!prompt.trim() && !imageFile) {
            setError('Please provide a prompt or an image to generate a video.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setVideoResult(null);

        try {
            // Fix: GenerateVideosRequest is not an exported type. Use `any`.
            const request: any = { model: 'veo-3.1-fast-generate-preview', prompt, config: { numberOfVideos: 1, resolution: '720p', aspectRatio } };
            if (imageFile) {
                request.image = { imageBytes: imageFile.base64, mimeType: imageFile.mimeType };
            }
            const resultBase64 = await generateVideo(request);
            setVideoResult(resultBase64);
        } catch (err) {
            console.error(err);
            let errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            if (errorMessage.includes("Requested entity was not found")) {
                errorMessage = "API Key error. Please select your key again.";
                setIsKeySelected(false);
            }
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, [prompt, imageFile, aspectRatio]);

    if (!window.aistudio) {
        return <div className="p-8 text-center text-red-500">Video generation is not available in this environment.</div>
    }

    if (!isKeySelected) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8">
                <div className="w-full max-w-md text-center bg-surface p-8 rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold mb-4">API Key Required</h2>
                    <p className="text-text-secondary mb-6">Video generation requires selecting an API key. Billing is managed by Google.</p>
                    <button onClick={handleSelectKey} className="w-full p-3 bg-primary text-white font-bold rounded-md hover:bg-primary-hover">Select API Key</button>
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 hover:underline mt-4 block">Learn more about billing</a>
                </div>
            </div>
        );
    }
    
    return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
            <div className="w-full max-w-5xl">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold">Generate Video with AI</h2>
                    <p className="text-text-secondary">Describe the video you want to create, optionally providing a starting image.</p>
                </div>
                {isLoading && (
                    <div className="fixed inset-0 bg-black/70 flex flex-col items-center justify-center z-30">
                        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-primary"></div>
                        <p className="mt-4 text-white text-lg font-semibold">Generating your masterpiece...</p>
                        <p className="text-gray-300">This may take a few minutes.</p>
                    </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-surface p-6 rounded-lg shadow-lg flex flex-col gap-6">
                        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g., A majestic lion roaring on a mountain top at sunrise" className="w-full p-3 bg-background border border-yellow-300 rounded-md focus:ring-2 focus:ring-primary focus:outline-none h-32 resize-none" disabled={isLoading} />
                        {!imageFile ? <ImageUpload onUpload={handleImageUpload} /> : (<div className="relative"><img src={`data:${imageFile.mimeType};base64,${imageFile.base64}`} alt="Uploaded" className="rounded-lg w-full"/><button onClick={() => setImageFile(null)} className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600">&times;</button></div>)}
                        <div className="flex gap-4">
                            {(['16:9', '9:16'] as const).map(r => (<button key={r} onClick={() => setAspectRatio(r)} disabled={isLoading} className={`flex-1 p-2 rounded-md border-2 transition-colors ${aspectRatio === r ? 'border-primary bg-primary/20' : 'border-yellow-300 hover:border-primary'}`}>{r}</button>))}
                        </div>
                        <button onClick={handleSubmit} disabled={isLoading || (!prompt.trim() && !imageFile)} className="w-full p-3 bg-primary text-white font-bold rounded-md hover:bg-primary-hover disabled:bg-gray-500 text-lg">Generate Video</button>
                        {error && <p className="text-red-500 text-center">{error}</p>}
                    </div>
                    <div className="bg-surface p-6 rounded-lg shadow-lg flex items-center justify-center min-h-[400px] relative">
                        {videoResult ? (<>
                          <video src={`data:video/mp4;base64,${videoResult}`} controls autoPlay loop className="w-full rounded-lg"></video>
                          <DownloadButton base64Data={videoResult} mimeType="video/mp4" filename="cheesymisy-video.mp4" />
                        </>) : (<div className="text-center text-text-secondary"><div className="text-5xl mb-4">🎥</div><p>Your generated video will appear here.</p></div>)}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Fun Cheese Effect ---
const CheeseRain: React.FC = () => {
    const cheeseCount = 20;
    const cheeses = Array.from({ length: cheeseCount }).map((_, i) => {
        const style = {
            left: `${Math.random() * 100}vw`,
            animationDuration: `${Math.random() * 8 + 7}s`, // 7 to 15 seconds
            animationDelay: `${Math.random() * 10}s`,
            fontSize: `${Math.random() * 1.5 + 0.75}rem`,
            opacity: Math.random() * 0.5 + 0.4, // 0.4 to 0.9
        };
        return <div key={i} className="cheese-emoji" style={style}>🧀</div>;
    });

    return (
        <>
            <style>{`
                .cheese-rain-container {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    overflow: hidden;
                    z-index: 0;
                    pointer-events: none;
                }
                .cheese-emoji {
                    position: absolute;
                    top: -50px; /* Start off-screen */
                    animation-name: fall;
                    animation-timing-function: linear;
                    animation-iteration-count: infinite;
                }
                @keyframes fall {
                    0% {
                        transform: translateY(0) rotate(0deg);
                    }
                    100% {
                        transform: translateY(105vh) rotate(360deg);
                    }
                }
            `}</style>
            <div className="cheese-rain-container">
                {cheeses}
            </div>
        </>
    );
};


// --- Main App Component ---

// Fix: Replaced conflicting global declaration with a named interface `AIStudio`
// to resolve the "Subsequent property declarations" error.
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    aistudio?: AIStudio;
  }
}

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<Tool>('GENERATE_IMAGE');
  
  const renderActiveTool = () => {
    switch (activeTool) {
      case 'GENERATE_IMAGE': return <ImageGenerator />;
      case 'CREATE_ART': return <ArtGenerator />;
      case 'EDIT_IMAGE': return <ImageEditor tool="EDIT_IMAGE" />;
      case 'COMBINE_IMAGES': return <ImageCombiner />;
      case 'REMOVE_BACKGROUND': return <ImageEditor tool="REMOVE_BACKGROUND" />;
      case 'RESTORE_PHOTO': return <ImageEditor tool="RESTORE_PHOTO" />;
      case 'GENERATE_VIDEO': return <VideoGenerator />;
      default: return <ImageGenerator />;
    }
  };

  return (
    <div className="flex h-full font-sans antialiased">
      <CheeseRain />
      <Sidebar activeTool={activeTool} setActiveTool={setActiveTool} />
      <main className="flex-1 flex flex-col relative bg-background/80 backdrop-blur-sm">
        {renderActiveTool()}
      </main>
    </div>
  );
};

export default App;