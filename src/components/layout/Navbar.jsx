import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Menu, X, Sun, Moon, ShoppingBag, User, LogOut, 
  LayoutDashboard, Package, History, ChevronDown, Brain 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../utils/helpers';
import Button from '../common/Button';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/products', label: 'Products', icon: Package },
  ];

  const userLinks = isAdmin
    ? [
        { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/admin/ai-monitoring', label: 'AI Monitoring', icon: Brain },
        { to: '/admin/products', label: 'Manage Products', icon: Package },
        { to: '/admin/orders', label: 'All Orders', icon: History },
      ]
    : [
        { to: '/orders', label: 'My Orders', icon: History },
        { to: '/negotiations', label: 'My Negotiations', icon: ShoppingBag },
      ];

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-40 w-full bg-white/80 dark:bg-primary-950/80 
                    backdrop-blur-lg border-b border-surface-200 dark:border-primary-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center gap-2 group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 
                           flex items-center justify-center shadow-lg shadow-accent-500/25
                           group-hover:shadow-accent-500/40 transition-shadow">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-primary-900 dark:text-surface-100">
              Smart<span className="text-accent-500">Price</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'px-4 py-2 rounded-xl font-medium transition-all duration-200',
                  isActive(link.to)
                    ? 'bg-accent-500/10 text-accent-600 dark:text-accent-400'
                    : 'text-primary-600 dark:text-primary-400 hover:bg-surface-100 dark:hover:bg-primary-800'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-primary-600 dark:text-primary-400
                       hover:bg-surface-100 dark:hover:bg-primary-800 transition-colors"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {isAuthenticated ? (
              /* User menu */
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl
                           hover:bg-surface-100 dark:hover:bg-primary-800 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-400 to-accent-600
                                 flex items-center justify-center text-white font-semibold text-sm">
                    {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden sm:block text-sm font-medium text-primary-900 dark:text-surface-100">
                    {user?.name || user?.email?.split('@')[0]}
                  </span>
                  <ChevronDown className={cn(
                    'w-4 h-4 text-surface-500 transition-transform duration-200',
                    userMenuOpen && 'rotate-180'
                  )} />
                </button>

                {/* User dropdown */}
                {userMenuOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 py-2 bg-white dark:bg-primary-900 
                                   rounded-xl shadow-lg border border-surface-200 dark:border-primary-800
                                   animate-fade-in-down z-20">
                      {/* User info */}
                      <div className="px-4 py-2 border-b border-surface-200 dark:border-primary-800">
                        <p className="text-sm font-medium text-primary-900 dark:text-surface-100">
                          {user?.name || 'User'}
                        </p>
                        <p className="text-xs text-surface-500 dark:text-surface-400 truncate">
                          {user?.email}
                        </p>
                        <span className={cn(
                          'inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full',
                          isAdmin 
                            ? 'bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400'
                            : 'bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-300'
                        )}>
                          {user?.role || 'USER'}
                        </span>
                      </div>

                      {/* Links */}
                      <div className="py-1">
                        {userLinks.map((link) => (
                          <Link
                            key={link.to}
                            to={link.to}
                            onClick={() => setUserMenuOpen(false)}
                            className={cn(
                              'flex items-center gap-3 px-4 py-2 text-sm transition-colors',
                              isActive(link.to)
                                ? 'bg-accent-500/10 text-accent-600 dark:text-accent-400'
                                : 'text-primary-700 dark:text-primary-300 hover:bg-surface-100 dark:hover:bg-primary-800'
                            )}
                          >
                            <link.icon className="w-4 h-4" />
                            {link.label}
                          </Link>
                        ))}
                      </div>

                      {/* Logout */}
                      <div className="border-t border-surface-200 dark:border-primary-800 pt-1">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-4 py-2 text-sm
                                   text-danger-600 dark:text-danger-400 
                                   hover:bg-danger-50 dark:hover:bg-danger-900/20 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* Auth buttons */
              <div className="hidden sm:flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigate('/auth/login')}>
                  Sign in
                </Button>
                <Button size="sm" onClick={() => navigate('/auth/register')}>
                  Get Started
                </Button>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-primary-600 dark:text-primary-400
                       hover:bg-surface-100 dark:hover:bg-primary-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-surface-200 dark:border-primary-800 
                       bg-white dark:bg-primary-950 animate-fade-in-down">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors',
                  isActive(link.to)
                    ? 'bg-accent-500/10 text-accent-600 dark:text-accent-400'
                    : 'text-primary-700 dark:text-primary-300 hover:bg-surface-100 dark:hover:bg-primary-800'
                )}
              >
                <link.icon className="w-5 h-5" />
                {link.label}
              </Link>
            ))}

            {isAuthenticated ? (
              <>
                <div className="border-t border-surface-200 dark:border-primary-800 my-2" />
                {userLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors',
                      isActive(link.to)
                        ? 'bg-accent-500/10 text-accent-600 dark:text-accent-400'
                        : 'text-primary-700 dark:text-primary-300 hover:bg-surface-100 dark:hover:bg-primary-800'
                    )}
                  >
                    <link.icon className="w-5 h-5" />
                    {link.label}
                  </Link>
                ))}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl font-medium
                           text-danger-600 dark:text-danger-400 
                           hover:bg-danger-50 dark:hover:bg-danger-900/20 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <div className="border-t border-surface-200 dark:border-primary-800 my-2" />
                <div className="flex gap-2 px-4">
                  <Button 
                    variant="secondary" 
                    className="flex-1"
                    onClick={() => {
                      navigate('/auth/login');
                      setMobileMenuOpen(false);
                    }}
                  >
                    Sign in
                  </Button>
                  <Button 
                    className="flex-1"
                    onClick={() => {
                      navigate('/auth/register');
                      setMobileMenuOpen(false);
                    }}
                  >
                    Get Started
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;