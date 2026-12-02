import { BottleIcon } from './Icons'
import { imagePosStyle } from '../lib/imagePos'

export default function ProductImage({ product, className = '' }) {
  if (product.image_url) {
    return (
      <img
        src={product.image_url}
        alt={product.name}
        loading="lazy"
        style={imagePosStyle(product.image_pos)}
        className={`h-full w-full object-cover ${className}`}
      />
    )
  }
  return (
    <div className={`flex h-full w-full items-center justify-center bg-smoke text-champagne/40 ${className}`}>
      <BottleIcon />
    </div>
  )
}
