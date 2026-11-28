import * as ImagePicker from 'expo-image-picker';

export type PickSource = 'library' | 'camera';

const MAX_SIDE = 800;

/** Downscales the picked image into a data URI so it fits in localStorage. */
async function toDataUri(uri: string): Promise<string> {
  const img = new Image();
  img.src = uri;
  await img.decode();
  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

export async function pickImage(_source: PickSource = 'library', square = false): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: square,
    aspect: square ? [1, 1] : undefined,
  });
  if (result.canceled || !result.assets[0]) return null;
  return toDataUri(result.assets[0].uri);
}

export function deleteImage(_uri: string): void {
  // Data URIs live inside the stored state: nothing to delete.
}
