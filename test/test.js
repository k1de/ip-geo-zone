import { test } from 'node:test'
import assert from 'node:assert/strict'
import { aton4, findCountryByIp, findTimezoneByIp, findTimezonesByCountry, getRanges, ntoa4 } from '../dist/index.js'
import countriesData from '../data/countries.js'
import timezonesData from '../data/timezones.js'

test('known IPs', () => {
    const cases = [
        ['8.8.8.8', 'US', 'America/New_York'],
        ['77.88.8.8', 'RU', 'Europe/Moscow'],
        ['200.160.2.3', 'BR', 'America/Sao_Paulo'],
        ['139.130.4.5', 'AU', 'Australia/Sydney'],
        ['130.149.7.201', 'DE', 'Europe/Berlin'],
        ['142.150.190.39', 'CA', 'America/Toronto'],
        ['193.0.6.139', 'NL', 'Europe/Amsterdam'],
        ['133.11.0.1', 'JP', 'Asia/Tokyo'],
    ]
    for (const [ip, country, timezone] of cases) {
        assert.equal(findCountryByIp(ip), country, ip)
        assert.equal(findTimezoneByIp(ip), timezone, ip)
    }
})

test('private addresses', () => {
    const ips = [
        '10.0.0.0', '10.255.255.255',
        '172.16.0.1', '172.31.255.255',
        '192.168.0.1', '192.168.255.255',
        '100.64.0.1', '100.127.255.255',
        '127.0.0.1', '127.255.255.255',
        '169.254.0.1', '169.254.255.255',
    ]
    for (const ip of ips) {
        assert.equal(findTimezoneByIp(ip), null, ip)
        assert.equal(findCountryByIp(ip), null, ip)
    }
})

test('addresses just outside private ranges are not treated as private', () => {
    const ips = [
        '9.255.255.255', '11.0.0.0',
        '172.15.255.255', '172.32.0.0',
        '192.167.255.255', '192.169.0.0',
        '100.63.255.255', '100.128.0.0',
        '126.255.255.255', '128.0.0.0',
        '169.253.255.255', '169.255.0.0',
    ]
    for (const ip of ips) {
        assert.notEqual(findCountryByIp(ip), null, ip)
        assert.notEqual(findTimezoneByIp(ip), null, ip)
    }
})

test('unknown and invalid addresses', () => {
    for (const ip of ['0.0.0.1', '192.0.2.1', '224.0.0.1', '255.255.255.255', '', 'abc', '1.2.3', '1.2.3.4.5', '256.0.0.1', '8.8.8.256', '-1.0.0.0', '8.8.8.-1', '::1', '2001:db8::1', '64:ff9b::8.8.8.8', '2:3::8.8.8.8']) {
        assert.equal(findCountryByIp(ip), null, ip)
        assert.equal(findTimezoneByIp(ip), null, ip)
    }
})

test('IPv4-mapped IPv6 addresses', () => {
    assert.equal(findCountryByIp('::ffff:8.8.8.8'), 'US')
    assert.equal(findTimezoneByIp('::FFFF:8.8.8.8'), 'America/New_York')
})

test('existing API is unchanged', () => {
    assert.equal(aton4('192.168.1.1'), 3232235777)
    assert.equal(aton4('255.255.255.255'), 4294967295)
    assert.equal(findTimezonesByCountry('US')[0], 'America/New_York')
    assert.deepEqual(findTimezonesByCountry('JP'), ['Asia/Tokyo'])
    assert.equal(findTimezonesByCountry('XX'), null)
    // Lenient inputs accepted by 1.0.0 keep working
    for (const ip of [' 8.8.8.8', '8.8.8.8 ', '8.8.8.8:80', '08.08.08.08']) {
        assert.equal(findCountryByIp(ip), 'US', JSON.stringify(ip))
    }
})

test('main timezone of multi-timezone countries', () => {
    const expected = {
        AU: 'Australia/Sydney',
        BR: 'America/Sao_Paulo',
        CA: 'America/Toronto',
        CD: 'Africa/Kinshasa',
        DE: 'Europe/Berlin',
        GL: 'America/Godthab',
        RU: 'Europe/Moscow',
        UZ: 'Asia/Tashkent',
        VN: 'Asia/Ho_Chi_Minh',
        US: 'America/New_York',
    }
    for (const [country, timezone] of Object.entries(expected)) {
        assert.ok(findTimezonesByCountry(country).includes(timezone), `${timezone} is not listed for ${country}`)
        const range = countriesData.find(record => record.countryCode === country)
        assert.ok(range, `no IP ranges for ${country}`)
        assert.equal(findTimezoneByIp(ntoa4(range.startIp)), timezone, country)
    }
})

test('country data is sorted and non-overlapping', () => {
    for (let i = 0; i < countriesData.length; i++) {
        const record = countriesData[i]
        assert.ok(record.startIp <= record.endIp, `invalid range at ${i}`)
        if (i > 0) assert.ok(record.startIp > countriesData[i - 1].endIp, `overlap at ${i}`)
    }
})

test('lookups are consistent with the data', () => {
    // A sample of ranges plus the first range of every country
    const firstOfCountry = new Map()
    for (const record of countriesData) {
        if (!firstOfCountry.has(record.countryCode)) firstOfCountry.set(record.countryCode, record)
    }
    const sample = [...countriesData.filter((_, i) => i % 97 === 0), ...firstOfCountry.values()]
    for (const { startIp, endIp, countryCode } of sample) {
        for (const ip of [ntoa4(startIp), ntoa4(endIp)]) {
            assert.equal(findCountryByIp(ip), countryCode, ip)
            const timezone = findTimezoneByIp(ip)
            const timezones = findTimezonesByCountry(countryCode)
            if (timezones) {
                assert.ok(timezones.includes(timezone), `${ip}: ${timezone} not in ${countryCode} timezones`)
            } else {
                assert.equal(timezone, null, ip)
            }
        }
    }
})

test('timezone names are valid', () => {
    for (const [country, { timezones }] of Object.entries(timezonesData)) {
        assert.ok(timezones.length > 0, country)
        assert.equal(new Set(timezones).size, timezones.length, `duplicates in ${country}`)
        for (const timeZone of timezones) {
            assert.doesNotThrow(() => new Intl.DateTimeFormat('en', { timeZone }), `${country}: ${timeZone}`)
        }
    }
})

test('ntoa4 is the inverse of aton4', () => {
    for (const ip of ['0.0.0.0', '0.0.0.255', '1.2.3.4', '8.8.8.8', '127.0.0.1', '128.0.0.0', '192.168.1.1', '255.255.255.255']) {
        assert.equal(ntoa4(aton4(ip)), ip)
    }
    for (const n of [-1, 2 ** 32, 1.5, NaN, Infinity]) {
        assert.throws(() => ntoa4(n), RangeError, String(n))
    }
})

test('getRanges of a known country', () => {
    for (const country of ['US', 'RU', 'DE', 'GL']) {
        const ranges = getRanges(country)
        assert.ok(ranges.length > 0, country)
        let previousEnd = -1
        for (const [start, end] of ranges) {
            assert.ok(aton4(start) <= aton4(end), `${country}: ${start} > ${end}`)
            assert.ok(aton4(start) > previousEnd, `${country}: ${start} is not after the previous range`)
            previousEnd = aton4(end)
            assert.equal(findCountryByIp(start), country, start)
            assert.equal(findCountryByIp(end), country, end)
        }
    }
    // Values match the data (GL: small country, keeps a failure diff readable)
    const expected = countriesData.filter(record => record.countryCode === 'GL').map(record => [record.startIp, record.endIp])
    assert.deepEqual(getRanges('GL').map(([start, end]) => [aton4(start), aton4(end)]), expected)
})

// Lengths instead of deepEqual on big arrays: a failing deepEqual on ~65k US ranges hangs node:test
test('getRanges edge cases', () => {
    assert.equal(getRanges('XX').length, 0)
    assert.equal(getRanges('us').length, 0)
    // The bundled data has no IPv6
    assert.equal(getRanges('US', { ipv6: true }).length, 0)
    assert.deepEqual(getRanges('GL', { ipv6: false }), getRanges('GL'))
    assert.deepEqual(getRanges('GL', null), getRanges('GL'))
    // Every range belongs to exactly one country
    const countries = new Set(countriesData.map(record => record.countryCode))
    const total = [...countries].reduce((sum, country) => sum + getRanges(country).length, 0)
    assert.equal(total, countriesData.length)
    // Results are copies: mutating them does not affect later calls
    getRanges('US')[0][0] = 'changed'
    assert.notEqual(getRanges('US')[0][0], 'changed')
})
