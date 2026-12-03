import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        {/* Brand Section */}
        <div className="footer-section footer-brand">
          <h2>Glow Theory</h2>
          <p>Beauty begins with self-care.</p>

          <h3>Our Delivery</h3>
          <div className="footer-badges">
            <span>Delivery</span>
            <span>Express</span>
          </div>

          <h3>Secure Payments</h3>
          <div className="footer-badges">
            <span>UPI</span>
            <span>VISA</span>
            <span>Mastercard</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-section">
          <h2>Quick Links</h2>
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/products">Products</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        {/* Account */}
        <div className="footer-section">
          <h2>My Account</h2>
          <Link to="/login">My Account</Link>
          <Link to="/cart">My Cart</Link>
          <Link to="/wishlist">My Wishlist</Link>
          <Link to="/orders">My Orders</Link>
        </div>

        {/* Contact */}
        <div className="footer-section">
          <h2>Contact Us</h2>
          <p>Location: Kerala, India</p>
          <p>Phone: +91 XXXXX XXXXX</p>
          <p>Email: support@glowtheory.com</p>

          <div className="footer-socials">
            <a href="https://www.instagram.com/">Instagram</a>
            <a href="https://www.facebook.com/">Facebook</a>
          </div>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 Glow Theory. All Rights Reserved.</p>
      </div>
    </footer>
  )
}

export default Footer