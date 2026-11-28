import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import { createId } from '@/domain/id';

/** Copies picked images into the app's private document directory so they survive cache cleanup. */
function imagesDirectory(): Directory {
  const dir = new Directory(Paths.document, 'images');
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

async function persistImage(uri: string): Promise<string> {
  const extension = uri.split('?')[0].split('.').pop()?.toLowerCase() ?? 'jpg';
  const target = new File(imagesDirectory(), `${createId()}.${extension.length <= 4 ? extension : 'jpg'}`);
  await new File(uri).copy(target);
  return target.uri;
}

export type PickSource = 'library' | 'camera';

/** Returns the persisted image uri, or null when cancelled / permission denied. */
export async function pickImage(source: PickSource = 'library', square = false): Promise<string | null> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new Error('permission-denied');

  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: 0.8,
    allowsEditing: square,
    aspect: square ? [1, 1] : undefined,
  };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled || !result.assets[0]) return null;
  return persistImage(result.assets[0].uri);
}

export function deleteImage(uri: string): void {
  try {
    if (!uri.startsWith(Paths.document.uri)) return;
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch (err) {
    console.warn('Failed to delete image', err);
  }
}
