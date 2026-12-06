
export interface IuserSignupInfo {
    name: string;
    email: string;
    password: string;
    role?: "organizer" | "attendee"

}
export interface IuserLoginInfo {
    email: string;
    password: string;
}
export interface IbookingInfo {
    event_id: number;
    tickets_booked: number
}
export interface IeventInfo {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
}
export interface IeventUpdateInfo {
    title?: string;
    description?: string;
    category?: string;
    date?: string;
    location?: string;
    total_seats?: number;
    price?: number;
}