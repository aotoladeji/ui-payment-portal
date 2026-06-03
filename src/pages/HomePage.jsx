import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function HomePage() {
  const { customProducts } = useAuth();
  
  // Filter available custom products by category
  const availableCustomProducts = customProducts.filter(p => p.available);

  return (
    <section className="landing landing-fit">
      <div className="landing-hero">
        <p className="eyebrow">Identity products portal</p>
        <h1>Student and Staff Identity Purchase Access</h1>
        <p>
          Select your role and verify your number against records uploaded by the super admin before accessing
          purchases.
        </p>
        <div className="hero-actions">
          <Link className="secondary-action hero-btn" to="/admin/login">
            Super Admin
          </Link>
        </div>
      </div>

      <div className="landing-options">
        <article className="service-card">
          <span className="service-code">01</span>
          <h2>Student Lanyard</h2>
          <p>Matric number verification, then continue to the lanyard purchase page.</p>
          <Link className="text-action" to="/verify/student">
            Student Lanyard Purchase
          </Link>
        </article>

        <article className="service-card">
          <span className="service-code">02</span>
          <h2>Staff Lanyard</h2>
          <p>Staff verify with PF number before accessing payment.</p>
          <Link className="text-action" to="/verify/staff">
            Start Lanyard Purchase
          </Link>
        </article>

        <article className="service-card">
          <span className="service-code">03</span>
          <h2>Staff ID Card</h2>
          <p>Start staff ID card processing and renewal.</p>
          <Link className="text-action" to="/verify/staff">
            Start staff ID card process
          </Link>
        </article>

        {/* Display Custom Products */}
        {availableCustomProducts.map((product, index) => (
          <article key={product.id} className="service-card">
            <span className="service-code">{String(index + 4).padStart(2, '0')}</span>
            <h2>{product.name}</h2>
            <p>{product.description || `Purchase ${product.name} for ${product.category === 'both' ? 'students and staff' : product.category}.`}</p>
            <p style={{ fontWeight: 700, color: "var(--ui-blue)", marginTop: "8px" }}>
              ₦{product.price.toLocaleString()}
            </p>
            <Link 
              className="text-action" 
              to={`/verify/${product.category === 'both' ? 'student' : product.category}`}
            >
              {product.category === 'student' ? 'Student Purchase' : 
               product.category === 'staff' ? 'Staff Purchase' : 
               'Purchase Now'}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export default HomePage;
