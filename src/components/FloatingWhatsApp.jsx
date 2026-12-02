import { whatsappLink } from '../lib/whatsapp'
import { WhatsAppIcon } from './Icons'

export default function FloatingWhatsApp() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="group fixed right-5 bottom-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-wsp text-white shadow-[0_10px_30px_-5px_rgba(31,168,85,0.6)] transition hover:scale-110"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-wsp/40 [animation-duration:2.5s]" />
      <WhatsAppIcon className="relative h-7 w-7" />
    </a>
  )
}
