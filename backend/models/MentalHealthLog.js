import mongoose from 'mongoose';

const mentalHealthLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    mood: {
        type: String, // e.g., 'happy', 'stressed', 'neutral'
        required: true
    },
    stressLevel: {
        type: Number, // 1-10
        min: 1,
        max: 10
    },
    notes: {
        type: String
    },
    aiAnalysis: {
        suggestions: [String],
        detectedEmotions: [String]
    }
}, {
    timestamps: true
});

const MentalHealthLog = mongoose.model('MentalHealthLog', mentalHealthLogSchema);

export default MentalHealthLog;
