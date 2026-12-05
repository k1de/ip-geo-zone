// Rebuilds data/countries.js from DB-IP "IP to Country Lite" (CC BY 4.0, https://db-ip.com)
// and updates the release date in README.md.
//
// Usage: npm run update-data            — latest release (current month, falls back to the previous one)
//        npm run update-data -- 2026-11 — specific release
import { chmod, readFile, rename, stat, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'

const COUNTRIES_FILE = new URL('../data/countries.js', import.meta.url)
const TIMEZONES_FILE = new URL('../data/timezones.js', import.meta.url)
const README_FILE = new URL('../README.md', import.meta.url)
const README_RELEASE = /(DB-IP Lite Country release )\d{4}-\d{2}/

// Must stay in sync with PRIVATE_RANGES in src/index.ts
const PRIVATE_RANGES = [['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16]]
    .map(([network, prefix]) => [aton4(network), aton4(network) + 2 ** (32 - prefix) - 1])

// A full release has ~300k IPv4 ranges; anything far below means a broken download
const MIN_RECORDS = 100000

function aton4(ipAddress) {
    const octets = ipAddress.split('.')
    if (octets.length !== 4 || !octets.every(octet => /^\d{1,3}$/.test(octet) && +octet <= 255)) {
        throw new Error(`Invalid IPv4 address: "${ipAddress}"`)
    }
    return octets.reduce((acc, octet) => acc * 256 + +octet, 0)
}

function releasesToTry(requested) {
    if (requested) {
        if (!/^\d{4}-\d{2}$/.test(requested)) throw new Error(`Expected release as YYYY-MM, got "${requested}"`)
        return [requested]
    }
    const now = new Date()
    const previous = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))
    return [now, previous].map(date => date.toISOString().slice(0, 7))
}

async function download(releases) {
    for (const release of releases) {
        const url = `https://download.db-ip.com/free/dbip-country-lite-${release}.csv.gz`
        const response = await fetch(url)
        if (response.ok) {
            console.log(`Downloaded ${url}`)
            return { release, csv: gunzipSync(Buffer.from(await response.arrayBuffer())).toString('utf8') }
        }
        if (response.status !== 404) throw new Error(`${url}: HTTP ${response.status}`)
        console.log(`${url}: not found (404)`)
    }
    throw new Error('No DB-IP release found')
}

function parse(csv) {
    const records = []
    for (const line of csv.split('\n')) {
        if (!line.trim()) continue
        const [start, end, countryCode] = line.trim().split(',')
        // IPv6 does not fit the numeric startIp/endIp format
        if (start.includes(':')) continue
        // ZZ = reserved / unallocated
        if (countryCode === 'ZZ') continue
        if (!/^[A-Z]{2}$/.test(countryCode)) throw new Error(`Unexpected country code in line: "${line}"`)
        records.push({ startIp: aton4(start), endIp: aton4(end), countryCode })
    }
    return records
}

// Sorts, validates and merges adjacent ranges of the same country.
// findCountryByIp relies on the result being sorted and non-overlapping (binary search).
function normalize(records) {
    records.sort((a, b) => a.startIp - b.startIp)
    const result = []
    for (const record of records) {
        if (record.startIp > record.endIp) throw new Error(`Invalid range: ${JSON.stringify(record)}`)
        const last = result.at(-1)
        if (last && record.startIp <= last.endIp) {
            throw new Error(`Overlapping ranges: ${JSON.stringify(last)} and ${JSON.stringify(record)}`)
        }
        if (last && last.countryCode === record.countryCode && last.endIp + 1 === record.startIp) {
            last.endIp = record.endIp
        } else {
            result.push({ ...record })
        }
    }
    for (const record of result) {
        if (PRIVATE_RANGES.some(([first, last]) => record.startIp <= last && record.endIp >= first)) {
            throw new Error(`Private address range assigned to a country: ${JSON.stringify(record)}`)
        }
    }
    if (result.length < MIN_RECORDS) throw new Error(`Only ${result.length} ranges parsed, expected at least ${MIN_RECORDS}`)
    return result
}

// Same minified output as the original file: 34624000 -> 34624e3
function minifyNumber(number) {
    const match = /^(\d+?)(0{3,})$/.exec(String(number))
    return match ? `${match[1]}e${match[2].length}` : String(number)
}

function serialize(records) {
    const items = records.map(({ startIp, endIp, countryCode }) =>
        `{startIp:${minifyNumber(startIp)},endIp:${minifyNumber(endIp)},countryCode:"${countryCode}"}`)
    return `const countriesData=[${items.join(',')}];export default countriesData`
}

// Writes via a temp file so an interrupted run never leaves a truncated file; keeps the file mode
async function writeAtomically(file, content) {
    // Dot prefix: npm always packs README*, so "README.md.tmp" would leak into the package
    const temp = new URL(`.${file.pathname.split('/').pop()}.tmp`, file)
    const { mode } = await stat(file)
    await writeFile(temp, content, { mode })
    await chmod(temp, mode)
    await rename(temp, file)
}

const { release, csv } = await download(releasesToTry(process.argv[2]))
const records = normalize(parse(csv))
await writeAtomically(COUNTRIES_FILE, serialize(records))

const readme = await readFile(README_FILE, 'utf8')
if (README_RELEASE.test(readme)) {
    await writeAtomically(README_FILE, readme.replace(README_RELEASE, (_, prefix) => prefix + release))
} else {
    console.warn(`README.md: release line not found, update the data date manually (${release})`)
}

const { default: timezones } = await import(TIMEZONES_FILE)
const countryCodes = [...new Set(records.map(record => record.countryCode))].sort()
const withoutTimezones = countryCodes.filter(code => !timezones[code])
console.log(`Release ${release}: ${records.length} IPv4 ranges, ${countryCodes.length} countries`)
if (withoutTimezones.length) console.log(`No timezones in data/timezones.js for: ${withoutTimezones.join(', ')}`)
console.log('Run `npm test` to check the new data')
