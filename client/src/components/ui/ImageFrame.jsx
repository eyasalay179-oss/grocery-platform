import { useState } from 'react'
import { ImageIcon, StoreIcon } from './icons'

// Grey frame for product and shop photos (PDF page 26).
// No image, or the image fails to load -> show an icon instead of a broken picture.
// bg = colour of the empty frame (grey, or e.g. "bg-white" on a coloured banner)
function ImageFrame({ src, alt = '', icon = 'image', className = 'h-32', bg = 'bg-soft' }) {
  const [failed, setFailed] = useState(false)
  const Icon = icon === 'store' ? StoreIcon : ImageIcon

  return (
    <div className={`flex items-center justify-center overflow-hidden rounded-lg text-gray-400 ${bg} ${className}`}>
      {src && !failed ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <Icon className="h-7 w-7" />
      )}
    </div>
  )
}

export default ImageFrame
