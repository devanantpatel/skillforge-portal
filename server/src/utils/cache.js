const NodeCache = require('node-cache');

// stdTTL: 300 seconds (5 minutes tak data RAM mein cache rahega)
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

module.exports = cache;

