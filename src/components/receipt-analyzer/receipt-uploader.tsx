'use client';

import { useState, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, Image as ImageIcon, FileImage, X } from 'lucide-react';

interface ReceiptUploaderProps {
  onUpload: (imageFile: File) => void;
}

export function ReceiptUploader({ onUpload }: ReceiptUploaderProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleImageSelect(files[0]);
    }
  };

  const handleImageSelect = (file: File) => {
    const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
    
    if (validImageTypes.includes(file.type)) {
      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please upload an image file (PNG, JPG, GIF, BMP, WebP)');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleImageSelect(files[0]);
    }
  };

  const handleSubmit = () => {
    if (selectedImage) {
      onUpload(selectedImage);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">

      {/* Image Upload */}
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="p-6">
          {!selectedImage ? (
            <div
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                dragActive 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="space-y-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <ImageIcon className="w-8 h-8 text-primary" />
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-2">Upload Receipt Image</h3>
                  <p className="text-foreground/60 mb-4">
                    Drag and drop your receipt screenshot or image here, or click to browse
                  </p>
                  
                  <Button onClick={() => fileInputRef.current?.click()}>
                    <Upload className="w-4 h-4 mr-2" />
                    Choose Image
                  </Button>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                </div>
                
                <p className="text-xs text-foreground/40">
                  Supports: PNG, JPG, GIF, BMP, WebP up to 10MB
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Selected Image</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={removeImage}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="w-4 h-4 mr-1" />
                  Remove
                </Button>
              </div>
              
              <div className="bg-muted rounded-lg p-4">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <FileImage className="w-8 h-8 text-primary" />
                  </div>
                  <div className="flex-grow">
                    <p className="font-medium">{selectedImage.name}</p>
                    <p className="text-sm text-foreground/60">
                      {(selectedImage.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                
                {imagePreview && (
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Preview:</p>
                    <div className="bg-white rounded border p-2 max-w-md mx-auto">
                      <img
                        src={imagePreview}
                        alt="Receipt preview"
                        className="w-full h-auto max-h-64 object-contain rounded"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="text-center">
        <Button
          size="lg"
          onClick={handleSubmit}
          disabled={!selectedImage}
          className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-md transition-transform hover:scale-105 disabled:hover:scale-100"
        >
          <ImageIcon className="w-5 h-5 mr-2" />
          Analyze Image with AI
        </Button>
        
        {selectedImage && (
          <p className="text-xs text-foreground/60 mt-2">
            AI will extract and structure text from your image
          </p>
        )}
      </div>
    </div>
  );
}