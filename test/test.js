import * as ipGeo from '../dist/index.js'

const ip = '8.8.8.8'
const countryCode = 'RU'

console.log(`findCountryByIp(${ip}):`, ipGeo.findCountryByIp(ip));
console.log(`findTimezonesByCountry(${countryCode}):`, ipGeo.findTimezonesByCountry(countryCode));
