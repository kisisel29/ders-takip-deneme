/**
 * Öğretmen kayıtları için onay kodu
 * Bu kodu değiştirmek için bu dosyayı düzenleyin veya environment variable kullanın
 * 
 * Güvenlik için production'da environment variable kullanmanız önerilir:
 * VITE_TEACHER_APPROVAL_CODE=your-secret-code
 */
export const TEACHER_APPROVAL_CODE = import.meta.env.VITE_TEACHER_APPROVAL_CODE || "Sel@m!M@tem@t!k";

