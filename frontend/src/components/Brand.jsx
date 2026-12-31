import { Link } from 'react-router-dom'

export default function Brand({ to = '/' }) {
  return (
    <Link className="brand" to={to} aria-label="CareerCraft home">
      <span className="brand-mark material-symbol" aria-hidden="true">auto_awesome</span>
      <span>CareerCraft</span>
    </Link>
  )
}
