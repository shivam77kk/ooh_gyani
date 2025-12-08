import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    icon: {
        type: String, // URL to icon
        required: true
    },
    criteria: {
        type: String, // e.g., 'complete_5_quizzes'
        required: true
    },
    points: {
        type: Number,
        default: 10
    }
}, {
    timestamps: true
});

const Achievement = mongoose.model('Achievement', achievementSchema);

export default Achievement;
