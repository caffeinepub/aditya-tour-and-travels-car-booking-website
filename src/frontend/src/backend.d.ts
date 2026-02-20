import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface ContactForm {
    name: string;
    email: string;
    message: string;
    phone: string;
}
export interface Booking {
    id: bigint;
    status: BookingStatus;
    vehicleType: VehicleType;
    date: Time;
    fare: bigint;
    user: Principal;
    passengers: bigint;
    pickupCity: string;
    dropCity: string;
}
export interface UserProfile {
    name: string;
    email: string;
    phone: string;
}
export enum BookingStatus {
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed",
    confirmed = "confirmed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum VehicleType {
    cab = "cab",
    car = "car",
    taxi = "taxi"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBooking(pickupCity: string, dropCity: string, date: Time, vehicleType: VehicleType, passengers: bigint, fare: bigint): Promise<bigint>;
    getAllBookings(): Promise<Array<Booking>>;
    getAllContactForms(): Promise<Array<ContactForm>>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getBooking(bookingId: bigint): Promise<Booking>;
    getBookingsByStatus(status: BookingStatus): Promise<Array<Booking>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserBookings(user: Principal): Promise<Array<Booking>>;
    getUserDashboard(): Promise<{
        currentBookings: Array<Booking>;
        pastBookings: Array<Booking>;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializeAccessControl(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveUserProfile(profile: UserProfile): Promise<void>;
    submitContactForm(form: ContactForm): Promise<void>;
    updateBookingStatus(bookingId: bigint, status: BookingStatus): Promise<void>;
}
