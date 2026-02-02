'use server';

import { login as authLogin, logout as authLogout, getCurrentUser, verifyTwoFactorLogin } from '@/lib/auth';
import { redirect } from 'next/navigation';

export async function loginAction(formData: FormData) {
    const userId = formData.get('userId') as string;
    const password = formData.get('password') as string;

    const result = await authLogin(userId, password);

    if (result.requiresTwoFactor) {
        // Redirect to 2FA verification page
        redirect(`/login/verify-2fa?userId=${userId}`);
    }

    if (result.success) {
        if (userId === 'admin') {
            redirect('/admin');
        } else {
            redirect('/dashboard');
        }
    }

    return result;
}

export async function verifyTwoFactorAction(formData: FormData) {
    const token = formData.get('token') as string;

    if (!token || token.length !== 6) {
        return { success: false, error: 'Please enter a valid 6-digit code' };
    }

    const result = await verifyTwoFactorLogin(token);

    if (result.success && result.user) {
        // Redirect based on role
        if (result.user.role === 'admin') {
            redirect('/admin');
        } else {
            redirect('/dashboard');
        }
    }

    return result;
}

export async function logoutAction() {
    await authLogout();
    redirect('/login');
}

export async function getCurrentUserAction() {
    return await getCurrentUser();
}

