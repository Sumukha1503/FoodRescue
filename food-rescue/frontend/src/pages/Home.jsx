import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { MetallicLogo } from "../components/ui/MetallicLogo";
import { ArrowRight, Leaf, Users, TrendingUp, Heart, Package, Bell } from "lucide-react";

export function Home() {
  const quotes = [
    {
      text: "The war against hunger is truly mankind's war of liberation.",
      author: "John F. Kennedy",
    },
    {
      text: "Waste not, want not. This simple wisdom is the foundation of a sustainable future.",
      author: "Traditional Proverb",
    },
    {
      text: "We cannot solve our problems with the same thinking we used when we created them.",
      author: "Albert Einstein",
    },
  ];

  const features = [
    {
      icon: Package,
      title: "List Surplus",
      description: "Restaurants and businesses can easily list their surplus food with details like quantity and pickup time.",
    },
    {
      icon: Bell,
      title: "Get Notified",
      description: "NGOs and volunteers receive real-time notifications of available food donations in their area.",
    },
    {
      icon: Heart,
      title: "Make an Impact",
      description: "Track your contribution to reducing waste and feeding communities through our comprehensive dashboard.",
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-primary/10 via-emerald-500/5 to-background relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div
            className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>

        <div className="container mx-auto text-center relative z-10">
          <motion.div
            className="flex justify-center mb-8"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              duration: 1,
              ease: "easeOut",
              type: "spring",
              stiffness: 100
            }}
          >
            <MetallicLogo size={140} />
          </motion.div>
          
          <motion.h1
            className="text-5xl md:text-7xl font-bold mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <span
              className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-emerald-500 to-primary/60"
              style={{
                textShadow: '0 0 40px rgba(34, 197, 94, 0.3)',
              }}
            >
              Turn Surplus Into Sustenance
            </span>
          </motion.h1>
          
          <motion.p
            className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            Join the movement to create a zero-waste food ecosystem. Connect businesses with communities, fight hunger, and save the planet.
          </motion.p>
          
          <motion.div
            className="flex gap-4 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
          >
            <Button asChild size="lg" className="shadow-lg shadow-primary/25">
              <Link to="/register">
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/login">Sign In</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Inspirational Quotes */}
      <section className="py-16 px-4 bg-muted/50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Words That Inspire Action</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {quotes.map((quote, index) => (
              <Card key={index} className="border-l-4 border-l-primary">
                <CardHeader>
                  <CardDescription className="text-lg italic">"{quote.text}"</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm font-semibold text-primary">— {quote.author}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">How Food Rescue Works</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Our platform seamlessly connects food donors with those who need it most, creating a sustainable ecosystem that benefits everyone.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-center mb-4">
                      <div className="p-3 bg-primary/10 rounded-full">
                        <Icon className="h-8 w-8 text-primary" />
                      </div>
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-primary text-primary-foreground">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <Users className="h-12 w-12 mx-auto mb-4" />
              <h3 className="text-4xl font-bold mb-2">1000+</h3>
              <p className="text-primary-foreground/80">Active Donors</p>
            </div>
            <div>
              <TrendingUp className="h-12 w-12 mx-auto mb-4" />
              <h3 className="text-4xl font-bold mb-2">50K+</h3>
              <p className="text-primary-foreground/80">Meals Saved</p>
            </div>
            <div>
              <Leaf className="h-12 w-12 mx-auto mb-4" />
              <h3 className="text-4xl font-bold mb-2">25 Tons</h3>
              <p className="text-primary-foreground/80">Waste Prevented</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Make a Difference?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Whether you're a restaurant with surplus food or an organization helping those in need, Food Rescue makes it easy to connect and create impact.
          </p>
          <Button asChild size="lg">
            <Link to="/register">
              Join Food Rescue Today <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}