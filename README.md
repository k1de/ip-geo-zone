# ip-geo-zone

⚠️ **Maintenance Notice**: This project is provided as-is and is unlikely to receive updates.

Simple library for determining country and timezone from IP address using embedded country and timezone data.

## Installation

```bash
npm install ip-geo-zone
```

## Usage

```javascript
import { findCountryByIp, findTimezoneByIp, findTimezonesByCountry, aton4 } from 'ip-geo-zone'

// Get country code from IP
const country = findCountryByIp('8.8.8.8')
console.log(country) // 'US'

// Get main timezone for IP
const timezone = findTimezoneByIp('8.8.8.8')
console.log(timezone) // 'America/New_York'

// Get timezones for country
const timezones = findTimezonesByCountry('US')
console.log(timezones) // ['America/New_York', 'America/Detroit', ...]

// Convert IP to numeric representation
const numeric = aton4('192.168.1.1')
console.log(numeric) // 3232235777
```

## API

### `findCountryByIp(ipAddress: string): string | null`

Returns country code (e.g., `'US'`) for the given IPv4 address, or `null` if not found or the address is not a valid IPv4. IPv4-mapped IPv6 addresses (`'::ffff:8.8.8.8'`) are supported.

### `findTimezoneByIp(ipAddress: string): string | null`

Returns the main timezone of the IP address's country (e.g., `'America/New_York'`), or `null` for private (`10/8`, `172.16/12`, `192.168/16`, `100.64/10`, `127/8`, `169.254/16`), unknown or invalid addresses. The result is always one of `findTimezonesByCountry(findCountryByIp(ipAddress))`.

### `findTimezonesByCountry(countryCode: string): string[] | null`

Returns array of timezone names for the given country code, or `null` if not found.

### `aton4(ipAddress: string): number`

Converts IPv4 address string to numeric representation.

## Data

- **IP → country**: [IP Geolocation by DB-IP](https://db-ip.com), [IP to Country Lite](https://db-ip.com/db/download/ip-to-country-lite), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Current data: DB-IP Lite Country release 2026-12. Modified: converted to JavaScript, IPv6 and reserved ranges removed, so IPv4 only. If your app displays lookup results, credit DB-IP with a link to https://db-ip.com.
- **Timezones**: legacy names are kept where Chrome still reports them via `Intl.DateTimeFormat().resolvedOptions().timeZone` (e.g., `Europe/Kiev`, `America/Godthab`). Other names are not normalized to Chrome's (e.g., `Asia/Kolkata` is listed, while Chrome reports `Asia/Calcutta`).

To refresh the IP data with the latest DB-IP release (from a git checkout):

```bash
npm run update-data            # latest release
npm run update-data -- 2026-11 # specific release (YYYY-MM)
```

## License

ISC. The bundled DB-IP data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
