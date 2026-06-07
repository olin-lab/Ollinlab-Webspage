'use client';

import { useState, useRef } from 'react';
import { Upload, X, FileImage } from 'lucide-react';
import { Button } from '@/components/ui/button';

const SAMPLES = [
  { src: '/samples/receipt-burger.jpeg', name: 'receipt-burger.jpeg' },
  { src: '/samples/receipt-next-cafe.jpeg', name: 'receipt-next-cafe.jpeg' },
  { src: '/samples/receipt-midtown-kitchen.webp', name: 'receipt-midtown-kitchen.webp' },
  { src: '/samples/receipt-tack-room.jpg', name: 'receipt-tack-room.jpg' },
];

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
    if (files.length > 0) handleImageSelect(files[0]);
  };

  const handleImageSelect = (file: File) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
    if (validTypes.includes(file.type)) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      alert('Please upload an image file (PNG, JPG, GIF, BMP, WebP)');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) handleImageSelect(files[0]);
  };

  const handleSampleClick = async (sample: typeof SAMPLES[number]) => {
    const res = await fetch(sample.src);
    const blob = await res.blob();
    const file = new File([blob], sample.name, { type: blob.type });
    handleImageSelect(file);
  };

  const handleSubmit = () => {
    if (selectedImage) onUpload(selectedImage);
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-8">
      {!selectedImage && (
        <div
          role="button"
          tabIndex={0}
          className={`relative rounded-md transition-all duration-300 cursor-pointer ${
            dragActive
              ? 'border-2 border-primary bg-primary/[0.02] shadow-sm'
              : 'border border-border hover:border-muted-foreground/30'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
        >
          <div className="flex flex-col items-center justify-center py-20 md:py-28 px-8">
            <div className={`flex items-center justify-center w-12 h-12 rounded-md border mb-6 transition-colors duration-300 ${
              dragActive ? 'border-primary/30 bg-primary/[0.03]' : 'border-border bg-muted/40'
            }`}>
              <Upload className={`w-5 h-5 transition-colors duration-300 ${dragActive ? 'text-primary' : 'text-muted-foreground'}`} />
            </div>
            <p className="text-sm font-medium text-primary mb-2">
              Drop a receipt image here, or click to browse
            </p>
            <p className="font-code text-[11px] text-muted-foreground">
              PNG, JPG, GIF, BMP, WebP up to 10 MB
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            className="hidden"
          />
        </div>
      )}

      {/* Sample receipts */}
      {!selectedImage && (
        <div className="flex flex-col items-center">
          <p className="font-code text-[10px] tracking-wider uppercase text-muted-foreground mb-3">
            Or try a sample
          </p>
          <div className="flex gap-4">
            {SAMPLES.map((sample) => (
              <button
                key={sample.name}
                onClick={() => handleSampleClick(sample)}
                className="group relative w-24 h-32 rounded border border-border overflow-hidden bg-muted/30 hover:border-muted-foreground/40 transition-colors"
              >
                <img
                  src={sample.src}
                  alt={sample.name}
                  className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedImage && (
        <div className="rounded-md border border-border overflow-hidden">
          {/* File info bar */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/20">
            <div className="flex items-center gap-3 min-w-0">
              <FileImage className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="font-code text-sm text-primary truncate">{selectedImage.name}</span>
              <span className="font-code text-[11px] text-muted-foreground flex-shrink-0">
                {(selectedImage.size / 1024 / 1024).toFixed(2)} MB
              </span>
            </div>
            <button
              onClick={removeImage}
              className="flex-shrink-0 p-1 text-muted-foreground hover:text-primary transition-colors"
              aria-label="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Image preview */}
          {imagePreview && (
            <div className="bg-muted/10 flex items-center justify-center p-6">
              <img
                src={imagePreview}
                alt="Receipt preview"
                className="w-auto h-auto max-h-72 object-contain rounded"
              />
            </div>
          )}
        </div>
      )}

      <div className="flex justify-center">
        <Button
          size="lg"
          onClick={handleSubmit}
          disabled={!selectedImage}
          className="bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-40"
        >
          Analyze Receipt
        </Button>
      </div>
    </div>
  );
}
