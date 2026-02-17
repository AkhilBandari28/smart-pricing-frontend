import { Link } from 'react-router-dom';
import { ShoppingBag, Github, Twitter, Linkedin } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { label: 'Products', to: '/products' },
      { label: 'Pricing', to: '#' },
      { label: 'Features', to: '#' },
    ],
    company: [
      { label: 'About', to: '#' },
      { label: 'Blog', to: '#' },
      { label: 'Careers', to: '#' },
    ],
    support: [
      { label: 'Help Center', to: '#' },
      { label: 'Contact', to: '#' },
      { label: 'Privacy', to: '#' },
    ],
  };

  const socialLinks = [
    { icon: Twitter, href: '#', label: 'Twitter' },
    { icon: Github, href: '#', label: 'GitHub' },
    { icon: Linkedin, href: '#', label: 'LinkedIn' },
  ];

  return (
    <footer className="bg-white dark:bg-primary-950 border-t border-surface-200 dark:border-primary-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 
                             flex items-center justify-center shadow-lg shadow-accent-500/25">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-primary-900 dark:text-surface-100">
                Smart<span className="text-accent-500">Price</span>
              </span>
            </Link>
            <p className="text-sm text-surface-500 dark:text-surface-400 max-w-xs">
              Smart pricing and negotiation platform. Get the best deals with AI-powered price negotiations.
            </p>

            {/* Social links */}
            <div className="flex items-center gap-3 mt-6">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="p-2 rounded-lg text-surface-500 hover:text-accent-500 
                           hover:bg-surface-100 dark:hover:bg-primary-800 transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Product links */}
          <div>
            <h4 className="font-display font-semibold text-primary-900 dark:text-surface-100 mb-4">
              Product
            </h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-surface-500 dark:text-surface-400 
                             hover:text-accent-500 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h4 className="font-display font-semibold text-primary-900 dark:text-surface-100 mb-4">
              Company
            </h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-surface-500 dark:text-surface-400 
                             hover:text-accent-500 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support links */}
          <div>
            <h4 className="font-display font-semibold text-primary-900 dark:text-surface-100 mb-4">
              Support
            </h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-surface-500 dark:text-surface-400 
                             hover:text-accent-500 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-surface-200 dark:border-primary-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-surface-500 dark:text-surface-400">
              © {currentYear} SmartPrice. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link 
                to="#" 
                className="text-sm text-surface-500 dark:text-surface-400 hover:text-accent-500 transition-colors"
              >
                Terms of Service
              </Link>
              <Link 
                to="#" 
                className="text-sm text-surface-500 dark:text-surface-400 hover:text-accent-500 transition-colors"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
