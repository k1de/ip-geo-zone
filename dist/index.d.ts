/**
 * Преобразует IP-адрес в числовое представление.
 * @param ipAddress - IP-адрес в формате строки (например, "192.168.1.1").
 * @returns Числовое представление IP-адреса.
 */
export declare function aton4(ipAddress: string): number;
/**
 * Находит код страны по IP-адресу.
 * @param ipAddress - IP-адрес в формате строки (например, "192.168.1.1").
 * @returns Код страны (например, "US"), или null, если страна не найдена.
 */
export declare function findCountryByIp(ipAddress: string): string | null;
/**
 * Находит часовые пояса по коду страны.
 * @param countryCode - Код страны (например, "US").
 * @returns Массив часовых поясов (например, ["America/New_York", "America/Los_Angeles"]), или null, если часовые пояса не найдены.
 */
export declare function findTimezonesByCountry(countryCode: string): string[] | null;
