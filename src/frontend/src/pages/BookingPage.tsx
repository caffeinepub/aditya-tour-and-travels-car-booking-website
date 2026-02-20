import { useState, useEffect } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useCreateBooking } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { VehicleType } from '../backend';
import { toast } from 'sonner';
import { Car, Users, MapPin, Calendar, Clock, IndianRupee } from 'lucide-react';

const cities = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad',
  'Jaipur', 'Surat', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal',
  'Visakhapatnam', 'Pimpri-Chinchwad', 'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana',
];

const vehicleTypes = [
  { value: 'car', label: 'Car (Sedan/Hatchback)', baseRate: 12 },
  { value: 'cab', label: 'Cab (SUV)', baseRate: 15 },
  { value: 'taxi', label: 'Taxi (Premium)', baseRate: 18 },
];

export default function BookingPage() {
  const { identity } = useInternetIdentity();
  const createBooking = useCreateBooking();
  
  const [pickupCity, setPickupCity] = useState('');
  const [dropCity, setDropCity] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType | ''>('');
  const [passengers, setPassengers] = useState('1');
  const [estimatedFare, setEstimatedFare] = useState<number | null>(null);
  const [showEstimate, setShowEstimate] = useState(false);

  const isAuthenticated = !!identity;

  // Calculate fare estimate
  const calculateFare = () => {
    if (!pickupCity || !dropCity || !vehicleType) {
      toast.error('Please fill in pickup city, drop city, and vehicle type');
      return;
    }

    if (pickupCity === dropCity) {
      toast.error('Pickup and drop cities must be different');
      return;
    }

    // Simple distance estimation (in reality, this would use a proper API)
    const baseDistance = 200; // km
    const randomFactor = Math.random() * 100 + 50;
    const distance = baseDistance + randomFactor;

    const vehicle = vehicleTypes.find(v => v.value === vehicleType);
    const baseRate = vehicle?.baseRate || 12;
    
    const fare = Math.round(distance * baseRate);
    setEstimatedFare(fare);
    setShowEstimate(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login to book a ride');
      return;
    }

    if (!estimatedFare) {
      toast.error('Please calculate fare estimate first');
      return;
    }

    if (!date || !time) {
      toast.error('Please select date and time');
      return;
    }

    try {
      const dateTime = new Date(`${date}T${time}`);
      const timestamp = BigInt(dateTime.getTime()) * BigInt(1_000_000); // Convert to nanoseconds

      const bookingId = await createBooking.mutateAsync({
        pickupCity,
        dropCity,
        date: timestamp,
        vehicleType: vehicleType as VehicleType,
        passengers: BigInt(passengers),
        fare: BigInt(estimatedFare),
      });

      toast.success(`Booking created successfully! Booking ID: ${bookingId}`);
      
      // Reset form
      setPickupCity('');
      setDropCity('');
      setDate('');
      setTime('');
      setVehicleType('');
      setPassengers('1');
      setEstimatedFare(null);
      setShowEstimate(false);
    } catch (error) {
      toast.error('Failed to create booking');
      console.error(error);
    }
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="container py-12">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Book Your Ride</h1>
          <p className="text-muted-foreground text-lg">
            Fill in the details below to book your outstation travel
          </p>
        </div>

        {!isAuthenticated && (
          <Alert className="mb-6">
            <AlertDescription>
              Please login to book a ride. Click the "Login" button in the header to continue.
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Booking Details</CardTitle>
            <CardDescription>Enter your travel information</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="pickupCity">
                    <MapPin className="inline h-4 w-4 mr-1" />
                    Pickup City
                  </Label>
                  <Select value={pickupCity} onValueChange={setPickupCity}>
                    <SelectTrigger id="pickupCity">
                      <SelectValue placeholder="Select pickup city" />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.map(city => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dropCity">
                    <MapPin className="inline h-4 w-4 mr-1" />
                    Drop City
                  </Label>
                  <Select value={dropCity} onValueChange={setDropCity}>
                    <SelectTrigger id="dropCity">
                      <SelectValue placeholder="Select drop city" />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.map(city => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">
                    <Calendar className="inline h-4 w-4 mr-1" />
                    Travel Date
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={today}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time">
                    <Clock className="inline h-4 w-4 mr-1" />
                    Travel Time
                  </Label>
                  <Input
                    id="time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vehicleType">
                    <Car className="inline h-4 w-4 mr-1" />
                    Vehicle Type
                  </Label>
                  <Select value={vehicleType} onValueChange={(value) => setVehicleType(value as VehicleType)}>
                    <SelectTrigger id="vehicleType">
                      <SelectValue placeholder="Select vehicle type" />
                    </SelectTrigger>
                    <SelectContent>
                      {vehicleTypes.map(vehicle => (
                        <SelectItem key={vehicle.value} value={vehicle.value}>
                          {vehicle.label} - ₹{vehicle.baseRate}/km
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passengers">
                    <Users className="inline h-4 w-4 mr-1" />
                    Number of Passengers
                  </Label>
                  <Input
                    id="passengers"
                    type="number"
                    min="1"
                    max="8"
                    value={passengers}
                    onChange={(e) => setPassengers(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={calculateFare}
                  className="flex-1"
                >
                  Calculate Fare
                </Button>
                <Button
                  type="submit"
                  disabled={!isAuthenticated || !estimatedFare || createBooking.isPending}
                  className="flex-1"
                >
                  {createBooking.isPending ? 'Booking...' : 'Confirm Booking'}
                </Button>
              </div>

              {showEstimate && estimatedFare && (
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Estimated Fare</p>
                        <p className="text-3xl font-bold text-primary flex items-center">
                          <IndianRupee className="h-6 w-6" />
                          {estimatedFare.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="text-right text-sm text-muted-foreground">
                        <p>{pickupCity} → {dropCity}</p>
                        <p>{vehicleTypes.find(v => v.value === vehicleType)?.label}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
