import mongoose from 'mongoose';

const graphEdgeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  fromNode: {
    type: String,
    required: true,
    index: true
  },
  toNode: {
    type: String,
    required: true,
    index: true
  },
  relationship: {
    type: String,
    enum: ['prerequisite', 'related_to', 'part_of', 'example_of', 'similar_to'],
    default: 'related_to'
  },
  strength: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.5
  },
  metadata: {
    source: String,
    confidence: Number
  }
}, {
  timestamps: true
});

graphEdgeSchema.index({ user: 1, fromNode: 1, toNode: 1 }, { unique: true });
graphEdgeSchema.index({ user: 1, fromNode: 1 });
graphEdgeSchema.index({ user: 1, toNode: 1 });

const GraphEdge = mongoose.model('GraphEdge', graphEdgeSchema);

export default GraphEdge;

