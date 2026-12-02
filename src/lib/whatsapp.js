import { BRAND } from '../config'
import { formatPrice, fullName, priceLabel } from './format'

/** size = { ml, price } opcional, para indicar el tamaño elegido. */
export function whatsappLink(product, size) {
  let text = 'Hola! Quisiera hacer una consulta sobre sus perfumes.'
  if (product) {
    const detail = size ? `${size.ml}ml - ${formatPrice(size.price)}` : priceLabel(product)
    text = `Hola! Me interesa el perfume *${fullName(product)}* (${detail}). ¿Está disponible?`
  }
  return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`
}
