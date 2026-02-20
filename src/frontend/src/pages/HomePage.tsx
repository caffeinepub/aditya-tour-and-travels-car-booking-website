import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Car, Clock, Shield, MapPin } from 'lucide-react';

type Page = 'home' | 'booking' | 'dashboard' | 'admin' | 'contact';

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const services = [
    {
      icon: '/assets/generated/car-booking-icon.dim_64x64.png',
      title: 'Car Booking',
      description: 'Comfortable sedans and hatchbacks for your journey',
    },
    {
      icon: '/assets/generated/cab-service-icon.dim_64x64.png',
      title: 'Cab Service',
      description: 'Professional cab services for outstation travel',
    },
    {
      icon: '/assets/generated/taxi-service-icon.dim_64x64.png',
      title: 'Taxi Service',
      description: 'Quick and reliable taxi bookings',
    },
  ];

  const features = [
    {
      icon: Clock,
      title: '24/7 Service',
      description: 'Round-the-clock availability for your convenience',
    },
    {
      icon: Shield,
      title: 'Safe & Secure',
      description: 'Verified drivers and well-maintained vehicles',
    },
    {
      icon: MapPin,
      title: 'Wide Coverage',
      description: 'Travel to any city across India',
    },
    {
      icon: Car,
      title: 'Multiple Options',
      description: 'Choose from various vehicle types',
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-accent/10 py-20 md:py-32">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                Your Journey,
                <br />
                <span className="text-primary">Our Priority</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl">
                Book comfortable and reliable cars, cabs, and taxis for outstation travel. Experience hassle-free journeys with Aditya Tour & Travels.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" onClick={() => onNavigate('booking')} className="text-lg px-8">
                  Book Now
                </Button>
                <Button size="lg" variant="outline" onClick={() => onNavigate('contact')} className="text-lg px-8">
                  Contact Us
                </Button>
              </div>
            </div>
            <div className="relative">
              <img
                src="/assets/generated/hero-taxi.dim_1200x600.jpg"
                alt="Taxi Service"
                className="rounded-2xl shadow-2xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Services</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Choose from our wide range of vehicle options for your outstation travel needs
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mb-4">
                    <img src={service.icon} alt={service.title} className="h-16 w-16" />
                  </div>
                  <CardTitle>{service.title}</CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full" onClick={() => onNavigate('booking')}>
                    Book Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Us</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We provide the best travel experience with our commitment to quality and customer satisfaction
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center space-y-3">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary">
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="font-semibold text-lg">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
            Book your ride now and experience comfortable, safe, and reliable travel with Aditya Tour & Travels
          </p>
          <Button size="lg" variant="secondary" onClick={() => onNavigate('booking')} className="text-lg px-8">
            Book Your Ride
          </Button>
        </div>
      </section>
    </div>
  );
}
