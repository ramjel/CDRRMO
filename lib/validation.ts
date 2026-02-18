// ./lib/validation.ts
// Input validation and sanitization utilities

// Sanitize a single string
export function sanitizeString(input: string): string {
  return input.trim().replace(/[<>]/g, "");
}

// Validate email format
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate Philippine phone number
export function validatePhone(phone: string): boolean {
  const phoneRegex = /^(09|\+639)[0-9]{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
}

// Validate URL format
export function validateURL(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === "http:" || urlObj.protocol === "https:";
  } catch {
    return false;
  }
}

// Validate date format
export function validateDate(date: string): boolean {
  const dateObj = new Date(date);
  return !isNaN(dateObj.getTime());
}

// Validate date is not in the future
export function validateDateNotFuture(date: string): boolean {
  const dateObj = new Date(date);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return dateObj <= today;
}

// Sanitize all string fields in an object
export function sanitizeFormData<T extends Record<string, any>>(data: T): T {
  const sanitized: T = { ...data };

  for (const key in sanitized) {
    if (typeof sanitized[key] === "string") {
      // Type assertion fixes TypeScript error
      sanitized[key] = sanitizeString(sanitized[key] as string) as T[Extract<
        keyof T,
        string
      >];
    }
  }

  return sanitized;
}
