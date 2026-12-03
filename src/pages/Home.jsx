
import { Link } from 'react-router-dom'

import skincare from '../assets/skincare (2).jpg'
import makeup from '../assets/makeup.jpg'
import haircare from '../assets/haircare.jpg'
import fragrance from '../assets/fragnance.jpg'
import heroImage from '../assets/glow.jpg'
import promotionFragrance from '../assets/promotion-fraganance.png'
import promotionHaircare from '../assets/promotion-haircare.png'
import promotionSkincare from '../assets/promotion-skincare.png'
import promotionMakeup from '../assets/promotion-makeup.jpg'

function Home() {
  const categories = [
    {
      name: 'Skincare',
      image: skincare,
      description: 'Care for your natural glow'
    },
    {
      name: 'Makeup',
      image: makeup,
      description: 'Express your beauty'
    },
    {
      name: 'Haircare',
      image: haircare,
      description: 'Love your hair'
    },
    {
      name: 'Fragrance',
      image: fragrance,
      description: 'Find your signature scent'
    }
   
  ]
  const promotions = [
    {
      name: 'Fragrance',
      image: promotionFragrance
    },
    {
      name: 'Haircare',
      image: promotionHaircare
    },
    {
      name: 'Skincare',
      image: promotionSkincare
    },
    {
      name: 'Makeup',
      image: promotionMakeup
    }
  ]

  return (
    <div className="home">

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <p>WELCOME TO GLOW THEORY</p>
          <h1>Your Beauty Ritual</h1>
          <p>Beauty, care and confidence in every product.</p>

          <Link to="/products" className="shop-button">
            Shop Now
          </Link>
        </div>

        <div className="hero-image">
          <img src={heroImage} alt="Glow Theory Beauty" />
        </div>
      </section>

      {/* Featured Offers */}
      <section className="promotions" aria-labelledby="promotions-heading">
        <div className="promotions-heading">
          <p>THE GLOW EDIT</p>
          <h2 id="promotions-heading">A little something for your routine</h2>
        </div>

        <div className="promotion-grid">
          {promotions.map(promotion => (
            <Link
              className="promotion-card"
              key={promotion.name}
              to={`/products?category=${encodeURIComponent(promotion.name)}`}
              aria-label={`Shop ${promotion.name}`}
            >
              <img src={promotion.image} alt="" />
            </Link>
          ))}
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories">
        <h2>Explore Our Collections</h2>
        <p>Find everything you need for your beauty routine.</p>

        <div className="category-list">

          {categories.map((category) => (
            <div className="category-card" key={category.name}>

              <img src={category.image} alt={category.name} />

              <div className="category-info">
                <h3>{category.name}</h3>
                <p>{category.description}</p>

                <Link
                  to={`/products?category=${encodeURIComponent(category.name)}`}
                >
                  Explore Now →
                </Link>

              </div>
            </div>
          ))}

        </div>
      </section>

    </div>
  )
}

export default Home
