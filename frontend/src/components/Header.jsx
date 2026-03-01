import { Link, useLocation } from "react-router-dom";
import { Phone, Menu, X, LogIn, Settings, UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();

  const navItems = [
    { name: "Home", href: "/" },
    { name: "Contact Support", href: "/contact", icon: Phone },
  ];

  const isActive = (href) => {
    if (href === "/") return location.pathname === "/";
    return location.pathname.startsWith(href);
  };

  return (
    <header className="bg-primary text-primary-foreground sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group" data-testid="header-logo">
            <img 
              src="/images/logo.jpg" 
              alt="Flagship Couriers" 
              className="w-10 h-10 rounded-sm object-contain bg-white"
            />
            <div className="flex flex-col">
              <span className="font-heading font-bold text-lg md:text-xl tracking-tight">
                FLAGSHIP
              </span>
              <span className="text-xs text-slate-400 font-medium tracking-wider uppercase hidden sm:block">
                Couriers
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
                className={`flex items-center gap-2 px-4 py-2 rounded-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                {item.icon && <item.icon className="w-4 h-4" />}
                {item.name}
              </Link>
            ))}
            
            {/* Admin Panel Link - only show to admin users */}
            {isAdmin && (
              <Link
                to="/admin"
                data-testid="nav-admin"
                className={`flex items-center gap-2 px-4 py-2 rounded-sm font-medium transition-colors ${
                  location.pathname.startsWith("/admin")
                    ? "bg-secondary text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Settings className="w-4 h-4" />
                Admin Panel
              </Link>
            )}

            {/* Auth section */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2 ml-2">
                <span className="text-slate-400 text-sm hidden lg:block">
                  {user?.name}
                </span>
                <Button
                  onClick={logout}
                  variant="ghost"
                  className="text-slate-300 hover:text-white hover:bg-white/10"
                  data-testid="nav-logout"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <Link
                to="/login"
                data-testid="nav-login"
                className="flex items-center gap-2 px-4 py-2 rounded-sm font-medium transition-colors ml-2 bg-secondary text-white hover:bg-secondary/90"
              >
                <UserPlus className="w-4 h-4" />
                Login / Sign Up
              </Link>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-white hover:bg-white/10"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-white/10">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                data-testid={`mobile-nav-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
                className={`flex items-center gap-3 px-4 py-3 font-medium transition-colors ${
                  isActive(item.href)
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                {item.icon && <item.icon className="w-5 h-5" />}
                {item.name}
              </Link>
            ))}
            
            {/* Mobile Admin Panel Link - only for admins */}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-admin"
                className="flex items-center gap-3 px-4 py-3 font-medium transition-colors text-slate-300 hover:text-white hover:bg-white/5"
              >
                <Settings className="w-5 h-5" />
                Admin Panel
              </Link>
            )}

            {/* Mobile Auth section */}
            <div className="border-t border-white/10 mt-2 pt-2">
              {isAuthenticated ? (
                <>
                  <div className="px-4 py-2 text-slate-400 text-sm">
                    Signed in as {user?.name}
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    data-testid="mobile-nav-logout"
                    className="flex items-center gap-3 px-4 py-3 font-medium text-red-400 hover:text-red-300 w-full"
                  >
                    <LogIn className="w-5 h-5" />
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  data-testid="mobile-nav-login"
                  className="flex items-center gap-3 px-4 py-3 font-medium transition-colors bg-secondary/20 text-secondary"
                >
                  <UserPlus className="w-5 h-5" />
                  Login / Sign Up
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
