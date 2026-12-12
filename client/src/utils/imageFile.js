// Same photo rules as the server, so the owner sees a problem before anything is uploaded.
const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024 // 2 MB

// returns an error message, or '' when the file is fine
export function checkImageFile(file) {
  if (!TYPES.includes(file.type)) return 'Use a JPG, PNG or WEBP image'
  if (file.size > MAX_SIZE) return 'The photo must be 2 MB or smaller'
  return ''
}

export const IMAGE_ACCEPT = TYPES.join(',')
