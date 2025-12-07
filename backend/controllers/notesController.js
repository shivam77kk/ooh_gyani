import Note from '../models/Note.js';

// Get all notes
export const getNotes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { subject, search, priority } = req.query;
    
    let query = { user: req.user._id, isArchived: false };
    
    if (subject) {
      query.subject = { $regex: subject, $options: 'i' };
    }
    
    if (priority) {
      query.priority = priority;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    const notes = await Note.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const totalNotes = await Note.countDocuments(query);
    const totalPages = Math.ceil(totalNotes / limit);
    
    res.json({
      success: true,
      notes,
      pagination: {
        currentPage: page,
        totalPages,
        totalNotes,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get notes error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error fetching notes'
    });
  }
};

// Get single note
export const getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: 'Note not found'
      });
    }
    
    res.json({
      success: true,
      note
    });
  } catch (error) {
    console.error('Get note error:', error.message);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid note ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error fetching note'
    });
  }
};

// Create note
export const createNote = async (req, res) => {
  try {
    const { title, content, subject, tags, priority } = req.body;
    
    const note = new Note({
      title,
      content,
      subject,
      tags: tags || [],
      priority: priority || 'medium',
      user: req.user._id
    });
    
    await note.save();
    
    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      note
    });
  } catch (error) {
    console.error('Create note error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error creating note'
    });
  }
};

// Update note
export const updateNote = async (req, res) => {
  try {
    const { title, content, subject, tags, priority } = req.body;
    const updateFields = {};
    
    if (title) updateFields.title = title;
    if (content) updateFields.content = content;
    if (subject) updateFields.subject = subject;
    if (tags) updateFields.tags = tags;
    if (priority) updateFields.priority = priority;
    updateFields.lastModified = new Date();
    
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateFields,
      { new: true, runValidators: true }
    );
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: 'Note not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Note updated successfully',
      note
    });
  } catch (error) {
    console.error('Update note error:', error.message);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid note ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error updating note'
    });
  }
};

// Delete note
export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: 'Note not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    console.error('Delete note error:', error.message);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid note ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error deleting note'
    });
  }
};

// Share a note with another user
export const shareNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    const note = await Note.findOne({
      _id: id,
      user: req.user._id
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        error: 'Note not found or you do not have permission to share this note'
      });
    }

    // Check if the note is already shared with this user
    if (note.sharedWith.includes(userId)) {
      return res.status(400).json({
        success: false,
        error: 'Note is already shared with this user'
      });
    }

    // Add user to sharedWith array
    note.sharedWith.push(userId);
    await note.save();

    res.status(200).json({
      success: true,
      message: 'Note shared successfully',
      data: {
        noteId: note._id,
        sharedWith: note.sharedWith
      }
    });
  } catch (error) {
    console.error('Share note error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error sharing note'
    });
  }
};

// Get all notes shared with the current user
export const getSharedNotes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { subject, search } = req.query;
    
    let query = { 
      sharedWith: req.user._id,
      isArchived: false 
    };
    
    if (subject) {
      query.subject = { $regex: subject, $options: 'i' };
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    const notes = await Note.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Note.countDocuments(query);
    
    res.json({
      success: true,
      count: notes.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: notes
    });
  } catch (error) {
    console.error('Get shared notes error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error fetching shared notes'
    });
  }
};

// Get a single shared note by ID
export const getSharedNote = async (req, res) => {
  try {
    const { id } = req.params;
    
    const note = await Note.findOne({
      _id: id,
      $or: [
        { user: req.user._id },
        { sharedWith: req.user._id }
      ]
    }).populate('user', 'name email');
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: 'Note not found or you do not have permission to view this note'
      });
    }
    
    res.json({
      success: true,
      data: note
    });
  } catch (error) {
    console.error('Get shared note error:', error.message);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid note ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error fetching shared note'
    });
  }
};

// Archive/Unarchive note
export const archiveNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: 'Note not found'
      });
    }
    
    note.isArchived = !note.isArchived;
    await note.save();
    
    res.json({
      success: true,
      message: `Note ${note.isArchived ? 'archived' : 'unarchived'} successfully`,
      note
    });
  } catch (error) {
    console.error('Archive note error:', error.message);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid note ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error archiving note'
    });
  }
};

