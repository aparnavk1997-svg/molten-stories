import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import BagDrawer from './components/BagDrawer';
import { BlownOutCandleIllustration } from './components/EmptyIllustrations';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import About from './pages/About';
import Contact from './pages/Contact';
import Admin from './pages/Admin';
import Account from './pages/Account';
import Track from './pages/Track';
import Pay from './pages/Pay';
import Policy from './pages/Policy';
import GiftBox from './pages/GiftBox';
import Saved from './pages/Saved';
import Review from './pages/Review';
import Gallery from './pages/Gallery';

function NotFound() {
  return (
    <div className="container page center-text empty-cart notfound-wrap">
      <BlownOutCandleIllustration />
      <h1>Page not found</h1>
      <p className="muted">The page you're looking for has blown out.</p>
      <Link to="/" className="btn">Back to home</Link>
    </div>
  );
}

/** A reset-password email may open any page of the site; send the customer to where they can choose the new password. */
function RecoveryRedirect() {
  const { session, recovering } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (session && recovering && pathname !== '/account') navigate('/account', { replace: true });
  }, [session, recovering, pathname, navigate]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <RecoveryRedirect />
      <Header />
      <BagDrawer />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/bag" element={<Cart />} />
          <Route path="/gift-box" element={<GiftBox />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/review" element={<Review />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/policies/:slug" element={<Policy />} />
          <Route path="/account" element={<Account />} />
          <Route path="/track" element={<Track />} />
          <Route path="/pay" element={<Pay />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
