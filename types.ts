export type Tool = 'GENERATE_IMAGE' | 'CREATE_ART' | 'EDIT_IMAGE' | 'COMBINE_IMAGES' | 'REMOVE_BACKGROUND' | 'RESTORE_PHOTO' | 'GENERATE_VIDEO';

export interface ImageFile {
  base64: string;
  mimeType: string;
  name: string;
}
