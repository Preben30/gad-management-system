export interface User {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    address: string;
    phone: string;
    password: string;
    gender: string;
    date_of_birth: string;
    role_id: number;
    created_at: string;
    updated_at: string;
    is_active: boolean;
    franchise_outlet_id: number | null;
    employeeInfo: {
        employee_id: number;
        user_id: number;
        job_title: string;
        date_of_joining: string;
        contact_number: string;
        emergency_contact_name: string;
        emergency_contact_number: string;
        created_at: string;
        updated_at: string;
    };
    Role: {
        role_id: number;
        role_name: string;
    };
}