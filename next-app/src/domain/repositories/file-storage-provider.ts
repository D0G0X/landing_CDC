export interface UploadImageInput {
  path: string
  bytes: Uint8Array
  contentType: "image/webp"
}

export interface FileStorageProvider {
  upload(input: UploadImageInput): Promise<void>
  remove(paths: string[]): Promise<void>
  download(path: string): Promise<Blob | null>
}
