import { Link, useLocation } from "react-router-dom";
import { Package, Phone, Menu, X, LogIn, Settings } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, isAdmin } = useAuth();

  const navItems = [
    { name: "Track Shipment", href: "/", icon: Package },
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
            <div className="w-10 h-10 bg-secondary rounded-sm flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-lg md:text-xl tracking-tight">
                flagship couriers
              </span>
              <span className="text-xs text-slate-400 font-medium tracking-wider uppercase hidden sm:block">
                FCX Logistics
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
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            ))}
            
            {/* Admin Panel Link - only show to admin users */}
            {isAdmin && (
              <Link
                to="/admin"
                data-testid="nav-admin"
                className={`flex items-center gap-2 px-4 py-2 rounded-sm font-medium transition-colors ml-2 ${
                  location.pathname.startsWith("/admin")
                    ? "bg-secondary text-white"
                    : "bg-secondary/80 text-white hover:bg-secondary"
                }`}
              >
                <Settings className="w-4 h-4" />
                Admin Panel
              </Link>
            )}
            
            {/* Login Link - only show when not authenticated */}
            {!isAuthenticated && (
              <Link
                to="/login"
                data-testid="nav-login"
                className="flex items-center gap-2 px-4 py-2 rounded-sm font-medium transition-colors ml-2 bg-secondary/80 text-white hover:bg-secondary"
              >
                <LogIn className="w-4 h-4" />
                Admin Login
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
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            ))}
            
            {/* Mobile Admin Panel Link - only for admins */}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-admin"
                className="flex items-center gap-3 px-4 py-3 font-medium transition-colors bg-secondary/20 text-secondary mt-2"
              >
                <Settings className="w-5 h-5" />
                Admin Panel
              </Link>
            )}
            
            {/* Mobile Login Link - only when not authenticated */}
            {!isAuthenticated && (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-login"
                className="flex items-center gap-3 px-4 py-3 font-medium transition-colors bg-secondary/20 text-secondary mt-2"
              >
                <LogIn className="w-5 h-5" />
                Admin Login
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
