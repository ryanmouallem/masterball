// Product
export interface Product {
    id: string;
    name: string;
    price: number;
    url: string;
    store: Store;
    inStock: boolean;
    sku: string;
    imageUrl?: string;
    detectedAt: Date;
}

// Store
export type Store = 'walmart' | 'gamestop' | 'costco'

// Task
export interface Task {
    id: string;
    product: Product;
    profile: CheckoutProfile;
    status: TaskStatus;
    createdAt: Date;
    updatedAt: Date;
}

export type TaskStatus = 
| 'idle'
| 'monitoring'
| 'carting'
| 'checking-out'
| 'success'
| 'failed'

// Checkout Profile
export interface CheckoutProfile {
    id: string;
    name: string;
    email: string;
    phone: string;
    shipping: ShippingAddress;
    payment: PaymentInfo;
}

export interface ShippingAddress {
    firstName: string;
    lastName: string;
    address1: string;
    address2?: string;
    city: string;
    province: string;
    zip: string;
    country: string;
}

export interface PaymentInfo {
    cardNumber: string;
    expMonth: string;
    expYear: string;
    cvv: string;
    nameOnCard: string
}

// Notification
export interface NotificationPayload {
    title: string;
    message: string;
    product?: Product;
    success: boolean;
}