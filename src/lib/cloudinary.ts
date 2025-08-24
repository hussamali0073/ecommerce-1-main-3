// Client-side Cloudinary utility functions

// Helper function to upload image to Cloudinary via our API
export async function uploadImage(imageFile: File): Promise<string> {
  try {
    const formData = new FormData();
    formData.append("file", imageFile);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to upload image");
    }

    const data = await response.json();
    return data.url;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw new Error("Failed to upload image");
  }
}

// Helper function to upload multiple images to Cloudinary
export async function uploadMultipleImages(
  imageFiles: File[]
): Promise<string[]> {
  try {
    if (imageFiles.length === 0) return [];

    // For better performance with multiple files, use the bulk upload endpoint
    const formData = new FormData();
    imageFiles.forEach((file) => {
      formData.append("files", file);
    });

    const response = await fetch("/api/upload/bulk", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to upload images");
    }

    const data = await response.json();
    return data.urls;
  } catch (error) {
    console.error("Error uploading multiple images:", error);
    throw new Error("Failed to upload images");
  }
}
