import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nebasthjhmumrdlkxydc.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1yIiwicm9sZSI6ImFub24iLCJleHAiOjE3NDY0OTY2MDAsImlhdCI6MTc0NjQ1MjYwMH0.LJqKE98xVjd0Gjd7VHBGWN0QyYHqFqEHCNq5F5uXZcI';

export const supabase = createClient(supabaseUrl, supabaseKey);

const BUCKET_NAME = 'portfolio-images';

export const uploadImage = async (file: File): Promise<string | null> => {
  const fileName = `${Date.now()}-${file.name.replace(/\s/g, '-')}`;
  
  try {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, file);

    if (error) {
      console.error('Upload error:', error.message);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  } catch (err) {
    console.error('Upload exception:', err);
    return null;
  }
};

export const uploadImageFromUrl = async (imageUrl: string, fileName?: string): Promise<string | null> => {
  if (!imageUrl) return null;
  
  try {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    const name = fileName || `${Date.now()}-image`;
    const file = new File([blob], name, { type: blob.type });
    
    return await uploadImage(file);
  } catch (err) {
    console.error('URL upload error:', err);
    return imageUrl;
  }
};

export const getImageUrl = (fileName: string): string => {
  return supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName).data.publicUrl;
};

export const deleteImage = async (fileName: string): Promise<boolean> => {
  try {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([fileName]);

    if (error) {
      console.error('Delete error:', error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

export const listImages = async (): Promise<string[]> => {
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .list();

    if (error) {
      console.error('List error:', error.message);
      return [];
    }

    return data?.map((file) =>
      supabase.storage.from(BUCKET_NAME).getPublicUrl(file.name).data.publicUrl
    ) || [];
  } catch {
    return [];
  }
};

export default supabase;