import { createRequire } from 'module';
const require = createRequire(import.meta.url);

try {
    const natural = require('natural');
    console.log('natural loaded via require');
    const analyzer = new natural.SentimentAnalyzer('English', natural.PorterStemmer, 'afinn');
    console.log('natural analyzer created');
} catch (e) {
    console.error('natural require error', e);
}
