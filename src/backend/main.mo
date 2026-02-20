import AccessControl "authorization/access-control";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";

actor {
  // ---------- Types ----------
  public type VehicleType = {
    #car;
    #cab;
    #taxi;
  };

  public type BookingStatus = {
    #pending;
    #confirmed;
    #completed;
    #cancelled;
  };

  public type Booking = {
    id : Nat;
    user : Principal;
    pickupCity : Text;
    dropCity : Text;
    date : Time.Time;
    vehicleType : VehicleType;
    passengers : Nat;
    fare : Nat;
    status : BookingStatus;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
  };

  public type ContactForm = {
    name : Text;
    email : Text;
    phone : Text;
    message : Text;
  };

  // ---------- State ----------
  var nextBookingId = 0;
  var nextContactFormId = 0;

  // Persistent Maps
  let bookings = Map.empty<Nat, Booking>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let contactForms = Map.empty<Nat, ContactForm>();

  // ---------- Access Control ----------
  let accessControlState = AccessControl.initState();

  // Initialize auth (first caller becomes admin, others become users)
  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    // Admin-only check happens inside
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  // ---------- User Profile Management ----------
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Legacy function for backward compatibility
  public shared ({ caller }) func saveUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ---------- Booking Management ----------
  public shared ({ caller }) func createBooking(
    pickupCity : Text,
    dropCity : Text,
    date : Time.Time,
    vehicleType : VehicleType,
    passengers : Nat,
    fare : Nat,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create bookings");
    };

    let bookingId = nextBookingId;
    nextBookingId += 1;

    let booking : Booking = {
      id = bookingId;
      user = caller;
      pickupCity;
      dropCity;
      date;
      vehicleType;
      passengers;
      fare;
      status = #pending;
    };

    bookings.add(bookingId, booking);
    bookingId;
  };

  public shared ({ caller }) func updateBookingStatus(bookingId : Nat, status : BookingStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update booking status");
    };
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking does not exist") };
      case (?booking) {
        let updatedBooking = { booking with status };
        bookings.add(bookingId, updatedBooking);
      };
    };
  };

  public query ({ caller }) func getUserBookings(user : Principal) : async [Booking] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own bookings");
    };

    let allBookings = bookings.values().toArray();
    allBookings.filter(
      func(booking) {
        booking.user == user;
      }
    );
  };

  // ---------- Contact Form Management ----------
  public shared ({ caller = _ }) func submitContactForm(form : ContactForm) : async () {
    // Anyone including guests can submit contact forms
    let formId = nextContactFormId;
    nextContactFormId += 1;
    contactForms.add(formId, form);
  };

  public query ({ caller }) func getAllContactForms() : async [ContactForm] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view contact forms");
    };
    contactForms.values().toArray();
  };

  // ---------- Booking Query Functions ----------
  public query ({ caller }) func getBooking(bookingId : Nat) : async Booking {
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking does not exist") };
      case (?booking) {
        if (caller != booking.user and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own bookings");
        };
        booking;
      };
    };
  };

  public query ({ caller }) func getBookingsByStatus(status : BookingStatus) : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can filter bookings by status");
    };
    let allBookings = bookings.values().toArray();
    allBookings.filter(
      func(booking) {
        booking.status == status;
      }
    );
  };

  // ---------- Dashboard Functions ----------
  public query ({ caller }) func getUserDashboard() : async {
    currentBookings : [Booking];
    pastBookings : [Booking];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access dashboard");
    };

    let allBookings = bookings.values().toArray();
    let userBookings = allBookings.filter(
      func(booking) {
        booking.user == caller;
      }
    );

    let current = userBookings.filter(
      func(booking) {
        booking.status == #confirmed or booking.status == #pending;
      }
    );

    let past = userBookings.filter(
      func(booking) {
        booking.status == #completed or booking.status == #cancelled;
      }
    );

    {
      currentBookings = current;
      pastBookings = past;
    };
  };

  // ---------- Admin Panel Functions ----------
  public query ({ caller }) func getAllBookings() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all bookings");
    };
    bookings.values().toArray();
  };

  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    userProfiles.values().toArray();
  };
};
