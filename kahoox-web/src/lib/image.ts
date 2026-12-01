export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif']
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const MAX_DIMENSION = 960

// Reduce la imagen a JPEG para que quepa en sessionStorage junto al resto del mock.
export function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      const scale = Math.min(
        1,
        MAX_DIMENSION / Math.max(image.width, image.height),
      )
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.width * scale)
      canvas.height = Math.round(image.height * scale)

      const context = canvas.getContext('2d')
      if (!context) {
        URL.revokeObjectURL(url)
        reject(new Error('canvas'))
        return
      }

      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }

    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('decode'))
    }

    image.src = url
  })
}
