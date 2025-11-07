//@ts-ignore
import countriesData from '../data/countries.js';
//@ts-ignore
import timezonesData from '../data/timezones.js';
/**
 * Преобразует IP-адрес в числовое представление.
 * @param ipAddress - IP-адрес в формате строки (например, "192.168.1.1").
 * @returns Числовое представление IP-адреса.
 */
export function aton4(ipAddress) {
    return ipAddress.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
}
/**
 * Находит код страны по IP-адресу.
 * @param ipAddress - IP-адрес в формате строки (например, "192.168.1.1").
 * @returns Код страны (например, "US"), или null, если страна не найдена.
 */
export function findCountryByIp(ipAddress) {
    const numericIp = aton4(ipAddress);
    for (const record of countriesData) {
        if (numericIp >= record.startIp && numericIp <= record.endIp) {
            return record.countryCode;
        }
    }
    return null; // Возвращает null, если страна не найдена
}
/**
 * Находит часовые пояса по коду страны.
 * @param countryCode - Код страны (например, "US").
 * @returns Массив часовых поясов (например, ["America/New_York", "America/Los_Angeles"]), или null, если часовые пояса не найдены.
 */
export function findTimezonesByCountry(countryCode) {
    const timezones = timezonesData?.[countryCode]?.timezones;
    if (timezones) {
        return timezones;
    }
    return null;
}
