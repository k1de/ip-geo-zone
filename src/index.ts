//@ts-ignore
import countriesData from '../data/countries.js'
//@ts-ignore
import timezonesData from '../data/timezones.js'

interface CountryRange {
    startIp: number
    endIp: number
    countryCode: string
}

/** Sorted by startIp, non-overlapping (guaranteed by scripts/update-data.js). */
const countryRanges: CountryRange[] = countriesData

/**
 * Main timezone for multi-timezone countries whose first listed timezone is not the main one.
 * Every value must be present in the country's list in data/timezones.js (checked by tests).
 */
const PRIMARY_TIMEZONES: Record<string, string> = {
    AU: 'Australia/Sydney',
    BR: 'America/Sao_Paulo',
    CA: 'America/Toronto',
    CD: 'Africa/Kinshasa',
    DE: 'Europe/Berlin',
    // Not America/Nuuk: Chrome still reports the legacy name
    GL: 'America/Godthab',
    RU: 'Europe/Moscow',
    UZ: 'Asia/Tashkent',
    VN: 'Asia/Ho_Chi_Minh',
}

/** Private, shared (CGNAT), loopback and link-local ranges. Keep in sync with scripts/update-data.js. */
const PRIVATE_RANGES: [number, number][] = ([
    ['10.0.0.0', 8],
    ['100.64.0.0', 10],
    ['127.0.0.0', 8],
    ['169.254.0.0', 16],
    ['172.16.0.0', 12],
    ['192.168.0.0', 16],
] as const).map(([network, prefix]): [number, number] => [aton4(network), aton4(network) + 2 ** (32 - prefix) - 1])

/**
 * Converts an IP address to its numeric representation.
 * @param ipAddress - IP address as a string (e.g., "192.168.1.1").
 * @returns Numeric representation of the IP address.
 */
export function aton4(ipAddress: string): number {
    return ipAddress.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0
}

/**
 * Converts an IPv4 address (or IPv4-mapped IPv6, e.g. "::ffff:8.8.8.8") to a number.
 * Returns null for anything that is not four octets in the 0-255 range.
 */
function parseIp(ipAddress: string): number | null {
    const address = ipAddress.trim().replace(/^::ffff:/i, '')
    const octets = address.split('.')
    // A colon before the last octet means IPv6 (e.g. "64:ff9b::8.8.8.8"); "8.8.8.8:80" stays accepted as before
    if (octets.length !== 4 || octets.slice(0, 3).some(octet => octet.includes(':'))) {
        return null
    }
    for (const octet of octets) {
        const value = parseInt(octet, 10)
        if (!(value >= 0 && value <= 255)) {
            return null
        }
    }
    return aton4(address)
}

function isPrivateIp(numericIp: number): boolean {
    return PRIVATE_RANGES.some(([first, last]) => numericIp >= first && numericIp <= last)
}

function lookupCountry(numericIp: number): string | null {
    let low = 0
    let high = countryRanges.length - 1
    while (low <= high) {
        const middle = (low + high) >>> 1
        const range = countryRanges[middle]
        if (numericIp < range.startIp) {
            high = middle - 1
        } else if (numericIp > range.endIp) {
            low = middle + 1
        } else {
            return range.countryCode
        }
    }
    return null
}

/**
 * Finds country code by IP address.
 * @param ipAddress - IPv4 address as a string (e.g., "8.8.8.8").
 * @returns Country code (e.g., "US"), or null if country is not found or the address is not a valid IPv4.
 */
export function findCountryByIp(ipAddress: string): string | null {
    const numericIp = parseIp(ipAddress)
    return numericIp === null ? null : lookupCountry(numericIp)
}

/**
 * Finds timezones by country code.
 * @param countryCode - Country code (e.g., "US").
 * @returns Array of timezones (e.g., ["America/New_York", "America/Detroit"]), or null if timezones are not found.
 */
export function findTimezonesByCountry(countryCode: string): string[] | null {
    const timezones = timezonesData?.[countryCode]?.timezones
    if (timezones) {
        return timezones
    }
    return null
}

/**
 * Finds the main timezone of the country of an IP address.
 * @param ipAddress - IPv4 address as a string (e.g., "8.8.8.8").
 * @returns Timezone (e.g., "America/New_York"), or null for private, unknown or invalid addresses.
 */
export function findTimezoneByIp(ipAddress: string): string | null {
    const numericIp = parseIp(ipAddress)
    if (numericIp === null || isPrivateIp(numericIp)) {
        return null
    }
    const countryCode = lookupCountry(numericIp)
    if (countryCode === null) {
        return null
    }
    return PRIMARY_TIMEZONES[countryCode] ?? findTimezonesByCountry(countryCode)?.[0] ?? null
}
