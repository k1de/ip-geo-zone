//@ts-ignore
import countriesData from '../data/countries.js'
//@ts-ignore
import timezonesData from '../data/timezones.js'

/**
 * Converts an IP address to its numeric representation.
 * @param ipAddress - IP address as a string (e.g., "192.168.1.1").
 * @returns Numeric representation of the IP address.
 */
export function aton4(ipAddress: string): number {
    return ipAddress.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0
}

/**
 * Finds country code by IP address.
 * @param ipAddress - IP address as a string (e.g., "192.168.1.1").
 * @returns Country code (e.g., "US"), or null if country is not found.
 */
export function findCountryByIp(ipAddress: string): string | null {
    const numericIp = aton4(ipAddress)
    for (const record of countriesData) {
        if (numericIp >= record.startIp && numericIp <= record.endIp) {
            return record.countryCode
        }
    }
    return null
}

/**
 * Finds timezones by country code.
 * @param countryCode - Country code (e.g., "US").
 * @returns Array of timezones (e.g., ["America/New_York", "America/Los_Angeles"]), or null if timezones are not found.
 */
export function findTimezonesByCountry(countryCode: string): string[] | null {
    const timezones = timezonesData?.[countryCode]?.timezones
    if (timezones) {
        return timezones
    }
    return null
}
