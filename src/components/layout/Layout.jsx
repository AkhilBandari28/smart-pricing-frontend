import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const Layout = ({ showFooter = true }) => {
  return (
    <div className="min-h-screen flex flex-col bg-surface-50 dark:bg-primary-950">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </div>
  );
};

export default Layout;
