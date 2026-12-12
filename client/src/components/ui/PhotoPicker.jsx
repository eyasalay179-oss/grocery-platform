import { useState } from 'react'
import Button from './Button'
import ImageFrame from './ImageFrame'
import { UploadIcon } from './icons'
import { buttonClass } from './buttonStyles'

// same rules as the server, so the owner sees a problem before anything is uploaded
const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024 // 2 MB

// Photo box (PDF page 16). imageSrc = the photo to show (a new preview or the saved one), or null.
// Click or drag a file in; onSelect gets the File, onRemove clears the photo.
function PhotoPicker({ imageSrc, onSelect, onRemove, error }) {
  const [dragging, setDragging] = useState(false)
  const [localError, setLocalError] = useState('')

  function pick(file) {
    if (!file) return
    if (!TYPES.includes(file.type)) {
      setLocalError('Use a JPG, PNG or WEBP image')
    } else if (file.size > MAX_SIZE) {
      setLocalError('The photo must be 2 MB or smaller')
    } else {
      setLocalError('')
      onSelect(file)
    }
  }

  function handleInput(e) {
    pick(e.target.files[0])
    e.target.value = '' // so choosing the same file again still counts as a change
  }

  function handleDrop(e) {
    e.preventDefault() // stop the browser from opening the file
    setDragging(false)
    pick(e.dataTransfer.files[0])
  }

  // the real file input is hidden inside a <label>: clicking the label opens the file window
  const fileInput = (
    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleInput} />
  )

  return (
    <div>
      {imageSrc ? (
        <>
          <ImageFrame src={imageSrc} alt="Product photo" className="aspect-square w-full" />
          <div className="mt-3 flex gap-2">
            <label className={`${buttonClass('outline')} flex-1 cursor-pointer focus-within:ring-2 focus-within:ring-brand/30`}>
              {fileInput}
              Change photo
            </label>
            <Button variant="outline" onClick={onRemove}>
              Remove
            </Button>
          </div>
        </>
      ) : (
        <label
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex aspect-[4/3] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 text-center focus-within:ring-2 focus-within:ring-brand/30 ${
            dragging ? 'border-brand bg-brand-soft' : 'border-line bg-page'
          }`}
        >
          {fileInput}
          <UploadIcon className="h-7 w-7 text-muted" />
          <span className="mt-2 text-sm">
            <span className="font-semibold text-brand-dark">Upload a photo</span> or drag it here
          </span>
          <span className="mt-1 text-xs text-muted">JPG, PNG or WEBP · max 2 MB</span>
        </label>
      )}
      {(localError || error) && <p className="mt-2 text-sm text-danger">{localError || error}</p>}
    </div>
  )
}

export default PhotoPicker
