import mongoose from 'mongoose';

const graphNodeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  nodeId: {
    type: String,
    required: true,
    index: true
  },
  label: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['concept', 'topic', 'skill', 'fact'],
    default: 'concept'
  },
  description: {
    type: String
  },
  masteryScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  metadata: {
    source: String,
    confidence: Number
  }
}, {
  timestamps: true
});

graphNodeSchema.index({ user: 1, nodeId: 1 }, { unique: true });
graphNodeSchema.index({ user: 1, type: 1 });

const GraphNode = mongoose.model('GraphNode', graphNodeSchema);

export default GraphNode;

