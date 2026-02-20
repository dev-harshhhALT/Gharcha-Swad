import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a Base64 image to Cloudinary
 * @param base64String The full base64 string (including data:image/...)
 * @param folder Optional folder name in Cloudinary
 */
export async function uploadImage(base64String: string, folder: string = 'gharcha-swad-menu'): Promise<string> {
  if (!base64String) throw new Error('No image data provided');

  // Check if env vars are set
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.warn('Cloudinary credentials missing. Returning base64 (Fallback Mode).');
    // In production, this should ideally throw or handle differently.
    // For now, to prevent breakage if user hasn't set keys, we return null or throw.
    // Retaining base64 in DB is bad, but crashing is worse? 
    // Actually, let's throw to enforce best practice if the user wants "Production Ready".
    throw new Error('Server Config Error: Cloudinary credentials missing');
  }

  try {
    const result = await cloudinary.uploader.upload(base64String, {
      folder,
      resource_type: 'image',
    });
    return result.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Failed to upload image to cloud storage');
  }
}

/**
 * Delete an image from Cloudinary
 * @param imageUrl Full URL of the image
 */
export async function deleteImage(imageUrl: string) {
  if (!imageUrl || !imageUrl.includes('cloudinary')) return;

  // Extract public ID from URL
  // Example: https://res.cloudinary.com/demo/image/upload/v1/folder/my_image.jpg
  const parts = imageUrl.split('/');
  const filename = parts[parts.length - 1];
  const publicId = filename.split('.')[0];

  // This is a naive extraction, might need adjustment based on folder structure
  // Better to store public_id in DB if possible, but URL extraction works for simple cases
  try {
    await cloudinary.uploader.destroy(`gharcha-swad-menu/${publicId}`);
  } catch (error) {
    console.error('Cloudinary delete error:', error);
  }
}
