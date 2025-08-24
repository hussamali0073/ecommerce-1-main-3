import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";
import path from "path";

/**
 * Downloads an image from a URL, uploads it to Cloudinary as a PNG format with favicon dimensions,
 * and returns the Cloudinary URL.
 *
 * @param logoUrl URL of the image to be converted to favicon and uploaded
 * @returns The Cloudinary URL of the uploaded favicon
 */
export async function uploadFavicon(logoUrl: string): Promise<string> {
  try {
    // Create a unique identifier based on timestamp
    const timestamp = Date.now();

    // Configure Cloudinary
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "",
      api_key: process.env.CLOUDINARY_API_KEY || "",
      api_secret: process.env.CLOUDINARY_API_SECRET || "",
    });

    // Download the image from the URL
    const response = await fetch(logoUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image from URL: ${logoUrl}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Convert to base64 with proper MIME type for image
    const contentType = response.headers.get("content-type") || "image/jpeg";
    const base64Image = `data:${contentType};base64,${buffer.toString(
      "base64"
    )}`;

    // Upload the image to Cloudinary as PNG (more compatible than ICO)
    // and use transformations for favicon dimensions
    const result = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader.upload(
        base64Image,
        {
          folder: process.env.CLOUDINARY_UPLOAD_PRESET || "ecommerce",
          public_id: `favicon-${timestamp}`,
          resource_type: "image",
          format: "png", // Use PNG instead of ICO for better compatibility
          transformation: [
            { width: 32, height: 32, crop: "fill" }, // Standard favicon size
          ],
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );
    });

    // Return the Cloudinary URL of the favicon
    return result.secure_url;
  } catch (error) {
    console.error("Error uploading favicon:", error);
    return "/favicon.ico"; // Return default favicon path on error
  }
}
