import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';
import { OAuth2Client } from 'google-auth-library';
 
// Initialize Google OAuth2 Client with both ID and 
const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// Register user
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User already exists with this email'
      });
    }

    const user = new User({
      name,
      email,
      password
    });
    
    await user.save();
    const token = generateToken(user._id);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage
      }
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error during registration'
    });
  }
};

// Login user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Account is deactivated'
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    const token = generateToken(user._id);
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        studySubjects: user.studySubjects
      }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error during login'
    });
  }
};

// Initiate Google OAuth (redirect flow)
export const initiateGoogleAuth = (req, res) => {
  try {
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${process.env.GOOGLE_REDIRECT_URI}&response_type=code&scope=profile email&access_type=offline&prompt=consent`;
    res.redirect(url);
    console.log(`🔐 Initiating Google OAuth with redirect: ${redirectUrl}`);
    
    const authUrl = client.generateAuthUrl({
      access_type: 'offline',
      scope: ['profile', 'email'],
      redirect_uri: redirectUrl,
      prompt: 'consent'
    });
    
    console.log(`🔗 Redirecting to Google: ${authUrl.substring(0, 100)}...`);
    res.redirect(authUrl);
  } catch (error) {
    console.error('Google auth initiation error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to initiate Google authentication',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Google OAuth Callback
export const googleAuthCallback = async (req, res) => {
  try {
    const { code, error } = req.query;
    
    // Check if Google returned an error
    if (error) {
      console.error('Google OAuth error:', error);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return res.redirect(`${frontendUrl}/auth/callback?success=false&error=${encodeURIComponent(error)}`);
    }
    
    // Check if authorization code is present
    if (!code) {
      console.error('No authorization code received from Google');
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return res.redirect(`${frontendUrl}/auth/callback?success=false&error=${encodeURIComponent('Authorization code is required. Please try signing in again.')}`);
    }

    const redirectUrl = `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
    
    // Exchange code for tokens
    const { tokens } = await client.getToken({
      code,
      redirect_uri: redirectUrl
    });
    
    client.setCredentials(tokens);
    
    // Get user info from Google
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    
    const payload = ticket.getPayload();
    const name = payload.name || `${payload.given_name} ${payload.family_name}`;
    const email = payload.email;
    const picture = payload.picture;
    
    // Check if user exists in education database
    let user = await User.findOne({ email });
    
    if (user) {
      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          error: 'Account is deactivated'
        });
      }
      
      if (picture && (!user.profileImage.url || user.profileImage.url !== picture)) {
        user.profileImage = {
          public_id: null,
          url: picture
        };
        await user.save();
        console.log(`✅ Updated Google OAuth user profile image in education database: ${email}`);
      }
    } else {
      // Create new user in education database
      user = new User({
        name,
        email,
        password: Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12),
        profileImage: {
          public_id: null,
          url: picture || 'https://res.cloudinary.com/dwgiqozyk/image/upload/v1234567890/default-profile.png'
        }
      });
      await user.save();
      console.log(`✅ Created new Google OAuth user in education database: ${email} (${user._id})`);
    }

    const token = generateToken(user._id);
    
    // Redirect to frontend with token (or return HTML page with token)
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/auth/callback?token=${token}&success=true`);
  } catch (error) {
    console.error('Google auth callback error:', error.message);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/auth/callback?success=false&error=${encodeURIComponent(error.message)}`);
  }
};

// Google OAuth Login (token-based flow - for JavaScript SDK)
export const googleLogin = async (req, res) => {
  try {
    const { tokenId } = req.body;
    
    if (!tokenId) {
      return res.status(400).json({
        success: false,
        error: 'Google token is required'
      });
    }

    // Verify Google ID token
    const ticket = await client.verifyIdToken({
      idToken: tokenId,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    
    if (!ticket) {
      return res.status(401).json({
        success: false,
        error: 'Invalid Google token'
      });
    }

    const payload = ticket.getPayload();
    const name = payload.name || payload.given_name + ' ' + payload.family_name;
    const email = payload.email;
    const picture = payload.picture;
    
    // Check if user exists in education database
    let user = await User.findOne({ email });
    
    if (user) {
      // User exists, check if account is active
      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          error: 'Account is deactivated'
        });
      }
      
      // Update profile image if changed
      if (picture && (!user.profileImage.url || user.profileImage.url !== picture)) {
        user.profileImage = {
          public_id: null,
          url: picture
        };
        await user.save();
        console.log(`✅ Updated Google user profile image in education database: ${email}`);
      }
    } else {
      // Create new user in education database
      user = new User({
        name,
        email,
        password: Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12), // Random password
        profileImage: {
          public_id: null,
          url: picture || 'https://res.cloudinary.com/dwgiqozyk/image/upload/v1234567890/default-profile.png'
        }
      });
      await user.save();
      console.log(`✅ Created new Google user in education database: ${email} (${user._id})`);
    }

    const token = generateToken(user._id);
    
    res.json({
      success: true,
      message: 'Google login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        studySubjects: user.studySubjects
      }
    });
  } catch (error) {
    console.error('Google login error:', error.message);
    console.error('Error details:', error);
    
    // Provide more specific error messages
    if (error.message && error.message.includes('Token used too early')) {
      return res.status(401).json({
        success: false,
        error: 'Token is not yet valid. Please try again.'
      });
    }
    
    if (error.message && error.message.includes('Token used too late')) {
      return res.status(401).json({
        success: false,
        error: 'Token has expired. Please sign in again.'
      });
    }
    
    if (error.message && error.message.includes('Invalid token signature')) {
      return res.status(401).json({
        success: false,
        error: 'Invalid Google token. Please sign in again.'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Server error during Google login',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get current user
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        studySubjects: user.studySubjects,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Get user error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error fetching user data'
    });
  }
};

// Logout (client-side token removal, server just confirms)
export const logout = (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful'
  });
};
