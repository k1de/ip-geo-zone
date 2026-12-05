/**
 * Converts an IP address to its numeric representation.
 * @param ipAddress - IP address as a string (e.g., "192.168.1.1").
 * @returns Numeric representation of the IP address.
 */
export declare function aton4(ipAddress: string): number;
/**
 * Finds country code by IP address.
 * @param ipAddress - IPv4 address as a string (e.g., "8.8.8.8").
 * @returns Country code (e.g., "US"), or null if country is not found or the address is not a valid IPv4.
 */
export declare function findCountryByIp(ipAddress: string): string | null;
/**
 * Finds timezones by country code.
 * @param countryCode - Country code (e.g., "US").
 * @returns Array of timezones (e.g., ["America/New_York", "America/Detroit"]), or null if timezones are not found.
 */
export declare function findTimezonesByCountry(countryCode: string): string[] | null;
/**
 * Finds the main timezone of the country of an IP address.
 * @param ipAddress - IPv4 address as a string (e.g., "8.8.8.8").
 * @returns Timezone (e.g., "America/New_York"), or null for private, unknown or invalid addresses.
 */
export declare function findTimezoneByIp(ipAddress: string): string | null;
