import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowRight, ShoppingBag, Zap, Shield, TrendingDown, 
  Users, DollarSign, Award, ChevronRight, Star 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common';

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const features = [
    {
      icon: Zap,
      title: 'AI-Powered Negotiation',
      description: 'Our smart algorithm analyzes market prices and finds the best deals for you.',
    },
    {
      icon: TrendingDown,
      title: 'Save Up to 30%',
      description: 'Users save an average of 30% on their purchases through our platform.',
    },
    {
      icon: Shield,
      title: 'Secure Payments',
      description: 'All transactions are encrypted and protected with bank-level security.',
    },
    {
      icon: Users,
      title: 'Trusted by Thousands',
      description: 'Join over 50,000 users who have already saved millions.',
    },
  ];

  const stats = [
    { label: 'Active Users', value: '50K+', icon: Users },
    { label: 'Total Saved', value: '$2M+', icon: DollarSign },
    { label: 'Success Rate', value: '94%', icon: Award },
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Small Business Owner',
      avatar: 'S',
      content: 'SmartPrice has revolutionized how I purchase inventory. I saved over $5,000 in just three months!',
      rating: 5,
    },
    {
      name: 'Michael Chen',
      role: 'Tech Enthusiast',
      avatar: 'M',
      content: 'The negotiation feature is incredible. I got my dream laptop for 25% less than the listed price.',
      rating: 5,
    },
    {
      name: 'Emily Rodriguez',
      role: 'Freelance Designer',
      avatar: 'E',
      content: 'Easy to use and the savings are real. Highly recommend for anyone looking to stretch their budget.',
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-primary-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        {/* Background decorations */}
        <div className="absolute inset-0 bg-mesh opacity-30" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full 
                           bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400
                           text-sm font-medium mb-6 animate-fade-in-down">
              <Zap className="w-4 h-4" />
              AI-Powered Price Negotiation
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold 
                          text-primary-900 dark:text-surface-100 mb-6 animate-fade-in-up">
              Get the Best Price,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r 
                             from-accent-500 to-accent-600">
                Every Time
              </span>
            </h1>

            {/* Subheadline */}
            <p className="text-xl text-surface-600 dark:text-surface-400 max-w-2xl mx-auto mb-10 
                         animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              Negotiate prices with our AI-powered platform. Save money on every purchase 
              with smart, automated price negotiations.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 
                           animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <Button 
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                onClick={() => navigate(isAuthenticated ? '/products' : '/auth/register')}
              >
                {isAuthenticated ? 'Browse Products' : 'Start Saving Today'}
              </Button>
              <Button 
                variant="secondary" 
                size="lg"
                onClick={() => navigate('/products')}
              >
                Explore Products
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mt-16 
                           animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl
                                 bg-accent-100 dark:bg-accent-900/30 text-accent-600 dark:text-accent-400 mb-3">
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-display font-bold text-primary-900 dark:text-surface-100">
                    {stat.value}
                  </div>
                  <div className="text-sm text-surface-500 dark:text-surface-400">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white dark:bg-primary-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-primary-900 dark:text-surface-100 mb-4">
              Why Choose SmartPrice?
            </h2>
            <p className="text-lg text-surface-600 dark:text-surface-400 max-w-2xl mx-auto">
              Our platform combines cutting-edge AI with a seamless user experience 
              to help you save money effortlessly.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group p-6 rounded-2xl bg-surface-50 dark:bg-primary-900 
                          border border-surface-200 dark:border-primary-800
                          hover:border-accent-500/50 hover:shadow-lg hover:shadow-accent-500/10
                          transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 
                               flex items-center justify-center mb-4 
                               group-hover:scale-110 transition-transform duration-300
                               shadow-lg shadow-accent-500/25">
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-display font-semibold text-primary-900 dark:text-surface-100 mb-2">
                  {feature.title}
                </h3>
                <p className="text-surface-500 dark:text-surface-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-primary-900 dark:text-surface-100 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-surface-600 dark:text-surface-400 max-w-2xl mx-auto">
              Start saving in just three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Browse Products', description: 'Explore our wide range of products from various categories.' },
              { step: '02', title: 'Make an Offer', description: 'Propose your price. You get up to 3 negotiation attempts.' },
              { step: '03', title: 'Save Money', description: 'Accept the best offer and complete your purchase securely.' },
            ].map((item, index) => (
              <div key={index} className="relative">
                {/* Connector line */}
                {index < 2 && (
                  <div className="hidden md:block absolute top-16 left-1/2 w-full h-0.5 
                                 bg-gradient-to-r from-accent-500 to-accent-400" />
                )}
                
                <div className="relative text-center">
                  <div className="inline-flex items-center justify-center w-32 h-32 rounded-full
                                 bg-gradient-to-br from-accent-400 to-accent-600 
                                 text-white text-4xl font-display font-bold
                                 shadow-xl shadow-accent-500/30 mb-6">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-display font-semibold text-primary-900 dark:text-surface-100 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-surface-500 dark:text-surface-400 max-w-xs mx-auto">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-white dark:bg-primary-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-primary-900 dark:text-surface-100 mb-4">
              What Our Users Say
            </h2>
            <p className="text-lg text-surface-600 dark:text-surface-400 max-w-2xl mx-auto">
              Join thousands of satisfied customers who save money every day
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index}
                className="p-6 rounded-2xl bg-surface-50 dark:bg-primary-900 
                          border border-surface-200 dark:border-primary-800"
              >
                {/* Rating */}
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-accent-400 text-accent-400" />
                  ))}
                </div>
                
                {/* Content */}
                <p className="text-primary-700 dark:text-primary-300 mb-6">
                  "{testimonial.content}"
                </p>
                
                {/* Author */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 
                                 flex items-center justify-center text-white font-semibold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-primary-900 dark:text-surface-100">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-surface-500 dark:text-surface-400">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 
                         overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 bg-mesh opacity-30" />
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent-500/20 rounded-full blur-3xl" />
            
            <div className="relative text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl
                             bg-gradient-to-br from-accent-400 to-accent-600 
                             shadow-xl shadow-accent-500/30 mb-6">
                <ShoppingBag className="w-8 h-8 text-white" />
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
                Ready to Start Saving?
              </h2>
              
              <p className="text-lg text-primary-300 mb-8 max-w-xl mx-auto">
                Join SmartPrice today and discover how much you can save 
                with AI-powered price negotiations.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button 
                  size="lg"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => navigate(isAuthenticated ? '/products' : '/auth/register')}
                >
                  {isAuthenticated ? 'Browse Products' : 'Create Free Account'}
                </Button>
                {!isAuthenticated && (
                  <Link 
                    to="/auth/login"
                    className="inline-flex items-center gap-2 text-primary-300 hover:text-white 
                             font-medium transition-colors"
                  >
                    Already have an account?
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
