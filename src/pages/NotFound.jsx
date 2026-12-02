import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <p className="text-gradient font-serif text-8xl">404</p>
      <p className="mt-4 text-pearl/60">Esta página no existe.</p>
      <Link to="/" className="btn-light mt-10">Ir al inicio</Link>
    </div>
  )
}
