"use client";
import React, { useState, useRef } from "react";
import Image from "next/image";
import { uploadImage, uploadMultipleImages } from "@/lib/cloudinary";

interface CloudinaryUploadProps {
  onUpload: (urls: string[]) => void;
  value?: string[];
  multiple?: boolean;
  maxFiles?: number;
  className?: string;
}

const CloudinaryUpload: React.FC<CloudinaryUploadProps> = ({
  onUpload,
  value = [],
  multiple = false,
  maxFiles = 5,
  className = "",
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [images, setImages] = useState<string[]>(value);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    try {
      setIsUploading(true);

      const files = Array.from(e.target.files);

      if (!multiple && files.length > 0) {
        // Single image upload
        const url = await uploadImage(files[0]);
        setImages([url]);
        onUpload([url]);
      } else if (multiple) {
        // Multiple images upload
        const urls = await uploadMultipleImages(files);
        const newImages = [...images, ...urls].slice(0, maxFiles);
        setImages(newImages);
        onUpload(newImages);
      }
    } catch (error) {
      console.error("Error uploading image(s):", error);
    } finally {
      setIsUploading(false);
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
    onUpload(newImages);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex flex-wrap gap-4">
        {images.map((url, index) => (
          <div
            key={index}
            className="relative h-24 w-24 rounded-md overflow-hidden border"
          >
            <Image
              src={url}
              alt={`Uploaded image ${index + 1}`}
              className="object-cover"
              fill
            />
            <button
              type="button"
              onClick={() => handleRemoveImage(index)}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 w-6 h-6 flex items-center justify-center"
              aria-label="Remove image"
            >
              ✕
            </button>
          </div>
        ))}

        {images.length < maxFiles && (
          <label
            htmlFor="fileUpload"
            className="h-24 w-24 border-2 border-dashed border-gray-300 rounded-md flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50"
          >
            {isUploading ? (
              <div className="animate-spin h-6 w-6 border-2 border-blue border-t-transparent rounded-full"></div>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <span className="mt-1 text-xs text-gray-500">Upload</span>
              </>
            )}
            <input
              id="fileUpload"
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              multiple={multiple}
              onChange={handleUpload}
              disabled={isUploading}
            />
          </label>
        )}
      </div>

      {multiple && (
        <p className="text-xs text-gray-500">
          Upload up to {maxFiles} images. {images.length}/{maxFiles} used.
        </p>
      )}
    </div>
  );
};

export default CloudinaryUpload;
