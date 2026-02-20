import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsCallerAdmin, useGetAllBookings, useGetAllUsers, useGetAllContactForms, useUpdateBookingStatus } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { BookingStatus } from '../backend';
import { toast } from 'sonner';
import { Users, Calendar, Mail } from 'lucide-react';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20',
  confirmed: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20',
  completed: 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20',
  cancelled: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20',
};

export default function AdminPage() {
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: bookings, isLoading: bookingsLoading } = useGetAllBookings();
  const { data: users, isLoading: usersLoading } = useGetAllUsers();
  const { data: contactForms, isLoading: formsLoading } = useGetAllContactForms();
  const updateStatus = useUpdateBookingStatus();

  const isAuthenticated = !!identity;

  const handleStatusUpdate = async (bookingId: bigint, newStatus: BookingStatus) => {
    try {
      await updateStatus.mutateAsync({ bookingId, status: newStatus });
      toast.success('Booking status updated successfully');
    } catch (error) {
      toast.error('Failed to update booking status');
      console.error(error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container py-12">
        <Alert>
          <AlertDescription>
            Please login to access the admin panel.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div className="container py-12">
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container py-12">
        <Alert variant="destructive">
          <AlertDescription>
            You do not have permission to access the admin panel.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Admin Panel</h1>
        <p className="text-muted-foreground">Manage bookings, users, and inquiries</p>
      </div>

      <Tabs defaultValue="bookings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="bookings">
            <Calendar className="h-4 w-4 mr-2" />
            Bookings
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="h-4 w-4 mr-2" />
            Users
          </TabsTrigger>
          <TabsTrigger value="inquiries">
            <Mail className="h-4 w-4 mr-2" />
            Inquiries
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bookings">
          <Card>
            <CardHeader>
              <CardTitle>All Bookings</CardTitle>
              <CardDescription>Manage and update booking statuses</CardDescription>
            </CardHeader>
            <CardContent>
              {bookingsLoading ? (
                <Skeleton className="h-64" />
              ) : bookings && bookings.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Route</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Vehicle</TableHead>
                        <TableHead>Fare</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.map(booking => {
                        const date = new Date(Number(booking.date) / 1_000_000);
                        return (
                          <TableRow key={booking.id.toString()}>
                            <TableCell className="font-mono text-sm">#{booking.id.toString()}</TableCell>
                            <TableCell>{booking.pickupCity} → {booking.dropCity}</TableCell>
                            <TableCell>{date.toLocaleDateString()}</TableCell>
                            <TableCell className="capitalize">{booking.vehicleType}</TableCell>
                            <TableCell>₹{Number(booking.fare).toLocaleString('en-IN')}</TableCell>
                            <TableCell>
                              <Badge className={statusColors[booking.status]}>
                                {booking.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Select
                                value={booking.status}
                                onValueChange={(value) => handleStatusUpdate(booking.id, value as BookingStatus)}
                                disabled={updateStatus.isPending}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value={BookingStatus.pending}>Pending</SelectItem>
                                  <SelectItem value={BookingStatus.confirmed}>Confirmed</SelectItem>
                                  <SelectItem value={BookingStatus.completed}>Completed</SelectItem>
                                  <SelectItem value={BookingStatus.cancelled}>Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No bookings found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Registered Users</CardTitle>
              <CardDescription>View all registered users</CardDescription>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <Skeleton className="h-64" />
              ) : users && users.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.phone}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No users found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inquiries">
          <Card>
            <CardHeader>
              <CardTitle>Contact Inquiries</CardTitle>
              <CardDescription>View customer inquiries and messages</CardDescription>
            </CardHeader>
            <CardContent>
              {formsLoading ? (
                <Skeleton className="h-64" />
              ) : contactForms && contactForms.length > 0 ? (
                <div className="space-y-4">
                  {contactForms.map((form, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="text-base">{form.name}</CardTitle>
                        <CardDescription>
                          {form.email} • {form.phone}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm">{form.message}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No inquiries found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
