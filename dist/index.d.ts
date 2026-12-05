/**
 * Converts an IP address to its numeric representation.
 * @param ipAddress - IP address as a string (e.g., "192.168.1.1").
 * @returns Numeric representation of the IP address.
 */
export declare function aton4(ipAddress: string): number;
/**
 * Converts a numeric representation back to an IPv4 address (inverse of aton4).
 * @param n - Integer from 0 to 4294967295.
 * @returns IPv4 address as a string (e.g., "192.168.1.1").
 * @throws RangeError if n is not an integer from 0 to 4294967295.
 */
export declare function ntoa4(n: number): string;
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
/**
 * Returns IP ranges of a country in ascending order.
 * @param country - Country code (e.g., "US").
 * @param options.ipv6 - Return IPv6 ranges. The bundled data is IPv4 only, so this currently returns [].
 * @returns Array of [start, end] addresses (e.g., [["1.32.233.0", "1.32.233.255"], ...]), or [] if the country has no data.
 */
export declare function getRanges(country: string, options?: {
    ipv6?: boolean;
}): [start: string, end: string][];
