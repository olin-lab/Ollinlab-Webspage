'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';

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
    <div className="space-y-8">
      {!selectedImage ? (
        <div
          role="button"
          tabIndex={0}
          className={`relative border rounded-md p-10 md:p-14 transition-colors cursor-pointer ${
            dragActive
              ? 'border-primary bg-primary/[0.02]'
              : 'border-border hover:border-primary/30'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
        >
          <div className="space-y-4">
            <Upload className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium text-primary">
                Drop a receipt image here, or click to browse
              </p>
              <p className="font-code text-[11px] text-muted-foreground mt-2">
                PNG, JPG, GIF, BMP, WebP up to 10 MB
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="border rounded-md p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-code text-sm text-primary truncate">{selectedImage.name}</p>
              <p className="font-code text-[11px] text-muted-foreground mt-1">
                {(selectedImage.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <button
              onClick={removeImage}
              className="flex-shrink-0 p-1 text-muted-foreground hover:text-primary transition-colors"
              aria-label="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {imagePreview && (
            <div className="mt-5 bg-muted/30 rounded p-3">
              <img
                src={imagePreview}
                alt="Receipt preview"
                className="w-full h-auto max-h-56 object-contain rounded"
              />
            </div>
          )}
        </div>
      )}

      <Button
        size="lg"
        onClick={handleSubmit}
        disabled={!selectedImage}
        className="bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-40"
      >
        Analyze Receipt
      </Button>
    </div>
  );
}
