
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { CaptionDisplay } from './components/CaptionDisplay';
import { generateCaptions } from './services/geminiService';
import { Header } from './components/Header';
import { ErrorDisplay } from './components/ErrorDisplay';
import type { Caption } from './types';

const App: React.FC = () => {
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [key, setKey] = useState<number>(Date.now()); // To reset file input

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageUpload = useCallback(async (selectedImage: File) => {
    setIsLoading(true);
    setError(null);
    setCaptions([]);
    setImage(selectedImage);
    setImageUrl(URL.createObjectURL(selectedImage));

    try {
      const base64Image = await fileToBase64(selectedImage);
      const generatedCaptions = await generateCaptions(base64Image, selectedImage.type);
      setCaptions(generatedCaptions);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred while generating captions.');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const handleReset = useCallback(() => {
    setImage(null);
    setImageUrl(null);
    setCaptions([]);
    setIsLoading(false);
    setError(null);
    setKey(Date.now()); // Force re-render of ImageUploader to clear its internal state
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="flex flex-col gap-6 bg-gray-800 p-6 rounded-2xl shadow-lg">
            <ImageUploader 
              key={key} 
              onImageUpload={handleImageUpload} 
              imageUrl={imageUrl}
              isLoading={isLoading} 
            />
             {imageUrl && (
              <button
                onClick={handleReset}
                disabled={isLoading}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-900 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Upload New Image
              </button>
            )}
          </div>

          <div className="flex flex-col gap-6 bg-gray-800 p-6 rounded-2xl shadow-lg min-h-[calc(100vh-14rem)]">
             <h2 className="text-2xl font-bold text-cyan-400 border-b-2 border-gray-700 pb-2">Generated Captions</h2>
            {error ? (
              <ErrorDisplay message={error} />
            ) : (
              <CaptionDisplay captions={captions} isLoading={isLoading} hasImage={!!imageUrl} />
            )}
          </div>
        </div>
      </main>
      <footer className="text-center p-4 text-gray-500 text-sm">
        <p>Powered by Google Gemini. Built with React & Tailwind CSS.</p>
      </footer>
    </div>
  );
};

export default App;
