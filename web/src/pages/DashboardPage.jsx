import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const cards = [
  {
    to: '/products',
    icon: 'P',
    title: 'Products',
    description: 'Manage products, pricing, and variants',
  },
  {
    to: '/categories',
    icon: 'C',
    title: 'Categories',
    description: 'Organize your product categories',
  },
  {
    to: '/attributes',
    icon: 'A',
    title: 'Attributes',
    description: 'Manage attributes (color, size) and their values',
  },
]

export default function DashboardPage() {
  const { user } = useAuth()

  return (
    <div>
      <div className="dashboard-hero">
        <p className="dashboard-eyebrow">Dashboard</p>
        <h1>Welcome back, {user?.name}</h1>
        <p className="dashboard-lead">Here&apos;s where you manage the ShopCraft catalog.</p>
      </div>

      <div className="dashboard-cards">
        {cards.map((card) => (
          <Link key={card.to} to={card.to} className="dashboard-card">
            <span className="dashboard-card-icon">{card.icon}</span>
            <h2>{card.title}</h2>
            <p>{card.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
