import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "../ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { MetallicLogo } from "../ui/MetallicLogo";
import { getCurrentUser, logout } from "../../services/api";
import { LogOut } from "lucide-react";

export function Navbar() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 100], [0.95, 1]);
  const blur = useTransform(scrollY, [0, 100], [8, 20]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <motion.nav
      style={{ opacity }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-lg'
          : 'bg-background/60 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo with Metallic Animation */}
        <Link to="/" className="flex items-center space-x-3 group">
          <motion.div
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <MetallicLogo size={56} />
          </motion.div>
          <div className="flex flex-col">
            <motion.span
              className="font-bold text-xl bg-gradient-to-r from-primary via-emerald-500 to-primary/60 bg-clip-text text-transparent"
              whileHover={{ scale: 1.05 }}
              style={{
                textShadow: '0 0 20px rgba(34, 197, 94, 0.3)',
              }}
            >
              Food Rescue
            </motion.span>
            <span className="text-[10px] text-muted-foreground font-medium tracking-wider">
              TURNING SURPLUS INTO SUSTENANCE
            </span>
          </div>
        </Link>

        {/* Navigation Items */}
        <div className="flex items-center space-x-4">
          <ThemeToggle />
          
          {user ? (
            <>
              <motion.span
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-sm text-muted-foreground hidden sm:inline-flex items-center gap-2"
              >
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                Welcome, <span className="font-semibold text-foreground">{user.name}</span>
              </motion.span>
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button asChild variant="ghost" className="relative overflow-hidden group">
                  <Link to="/dashboard">
                    <span className="relative z-10">Dashboard</span>
                    <motion.div
                      className="absolute inset-0 bg-primary/10"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: 0 }}
                      transition={{ duration: 0.3 }}
                    />
                  </Link>
                </Button>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  size="sm"
                  className="relative overflow-hidden group border-destructive/50 hover:border-destructive"
                >
                  <LogOut className="h-4 w-4 mr-2 group-hover:rotate-12 transition-transform" />
                  <span>Logout</span>
                </Button>
              </motion.div>
            </>
          ) : (
            <>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button asChild variant="ghost" className="relative overflow-hidden group">
                  <Link to="/login">
                    <span className="relative z-10">Login</span>
                    <motion.div
                      className="absolute inset-0 bg-primary/10"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: 0 }}
                      transition={{ duration: 0.3 }}
                    />
                  </Link>
                </Button>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button asChild className="relative overflow-hidden shadow-lg shadow-primary/25">
                  <Link to="/register">
                    <motion.span
                      className="relative z-10"
                      animate={{
                        textShadow: [
                          "0 0 0px rgba(255,255,255,0)",
                          "0 0 8px rgba(255,255,255,0.5)",
                          "0 0 0px rgba(255,255,255,0)",
                        ],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    >
                      Register
                    </motion.span>
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/20 to-primary/0"
                      animate={{
                        x: ['-100%', '200%'],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear"
                      }}
                    />
                  </Link>
                </Button>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
}