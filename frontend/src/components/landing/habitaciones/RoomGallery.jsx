import React, { useState } from 'react'
import { CImage } from '@coreui/react'

const RoomGallery = ({ images = [], title = 'Habitación' }) => {
  const [selected, setSelected] = useState(0)

  if (images.length === 0) {
    return (
      <div className="room-gallery-empty">
        Sin fotografías disponibles
      </div>
    )
  }

  const current = selected < images.length ? selected : 0

  return (
    <div className="room-gallery">

      <CImage
        src={images[current]}
        alt={`${title} - Fotografía ${current + 1}`}
        className="room-gallery-main"
      />

      <div className="room-gallery-thumbnails">

        {images.map((image, index) => (
          <button
            key={index}
            type="button"
            className={`room-gallery-thumbnail ${
              current === index ? 'active' : ''
            }`}
            onClick={() => setSelected(index)}
            aria-label={`Ver fotografía ${index + 1}`}
            aria-pressed={current === index}
          >
            <CImage
              src={image}
              alt={`${title} - Miniatura ${index + 1}`}
              loading="lazy"
            />
          </button>
        ))}

      </div>

    </div>
  )
}

export default RoomGallery