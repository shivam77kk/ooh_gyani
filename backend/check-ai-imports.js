import { SentimentAnalyzer, PorterStemmer } from 'natural';
console.log('natural imported');
try {
    const analyzer = new SentimentAnalyzer('English', PorterStemmer, 'afinn');
    console.log('natural analyzer created');
} catch (e) {
    console.error('natural usage error', e);
}

// Toxicity removed
console.log('toxicity skipped');
